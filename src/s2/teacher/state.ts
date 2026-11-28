// 과업 #2 상담 · 교사 화면 상태 (v0.4: 학생 고르기 → 상담 준비 → 상담 중 기록 → 상담일지).
// 교사 앱 안에서만 저장합니다. 학부모 앱은 이 값을 읽지 않습니다.
import type { AreaId } from '../../data/mock.ts'
import { isObject, isStringArray } from '../storage.ts'
import {
  AFTER_NOTES,
  AI_EXTRA_ACTIONS,
  AREAS,
  CHECK_QUESTIONS,
  COUNSEL_INFO_V4,
  JOURNAL_EXTRA_TEACHER_MEMO,
  JOURNAL_NEXT,
  JOURNAL_ROWS,
  JOURNAL_SUMMARY,
  RECORD_AGREED,
  RECORD_HOME,
  RECORD_OTHER,
  RECORD_PARENT_Q,
  RECORD_TEACHER_MEMO,
  SCHOOL_SUMMARY,
  TOPIC_HEADLINE,
  type AfterNote,
  type CheckQuestion,
  type CounselInfo,
  type JournalRow,
} from './v04.ts'

/** v0.4에서 상태 모양이 바뀌어 새 키를 씁니다(옛 s2-teacher-v3 값은 읽지 않음). */
export const S2_TEACHER_V4_KEY = 's2-teacher-v4'

export type Step = 1 | 2 | 3 | 4

export type TeacherState = {
  step: Step
  /** 상담 준비를 연 학생 (2단계 열림) */
  prepared: boolean
  /** 학부모에게 미리 보냄 */
  present: boolean
  /** 상담 시작 (3단계 열림) */
  started: boolean
  /** 상담 마침 · 상담일지 초안 만들어짐 (4단계 열림) */
  finished: boolean
  /** 공유본 보냄 (끝 화면) */
  shared: boolean
  info: CounselInfo
  headline: string
  checks: CheckQuestion[]
  schoolSummary: Record<AreaId, string>
  /** 기록지: 학부모가 말한 집에서의 모습 메모 / 함께 정한 일 */
  home: Record<AreaId, string[]>
  agreed: Record<AreaId, string[]>
  parentQ: string
  other: string
  teacherMemo: string
  /** 상담일지 */
  summary: string
  rows: Record<AreaId, JournalRow>
  teacherMemos: string[]
  next: string
  after: AfterNote[]
}

const perArea = <T,>(make: (area: AreaId) => T) => Object.fromEntries(AREAS.map((a) => [a, make(a)])) as Record<AreaId, T>

export function initialTeacherState(): TeacherState {
  return {
    step: 1,
    prepared: false,
    present: false,
    started: false,
    finished: false,
    shared: false,
    info: { ...COUNSEL_INFO_V4 },
    headline: TOPIC_HEADLINE,
    checks: CHECK_QUESTIONS.map((q) => ({ ...q })),
    schoolSummary: perArea((a) => SCHOOL_SUMMARY[a].text),
    home: perArea((a) => [...RECORD_HOME[a]]),
    agreed: perArea((a) => [...RECORD_AGREED[a]]),
    parentQ: RECORD_PARENT_Q,
    other: RECORD_OTHER,
    teacherMemo: RECORD_TEACHER_MEMO,
    summary: JOURNAL_SUMMARY,
    rows: perArea((a) => ({ ...JOURNAL_ROWS[a], actions: [...JOURNAL_ROWS[a].actions] })),
    teacherMemos: [],
    next: JOURNAL_NEXT,
    after: AFTER_NOTES.map((n) => ({ ...n })),
  }
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x.trim() === b[i])

/**
 * 「상담 마치기」: 기록지 메모로 상담일지 초안을 만듭니다(AI 정리 흉내).
 * - 집에서의 모습: 기록지 메모가 예시 그대로면 다듬은 문장, 고쳤으면 메모를 이어 붙인 문장.
 * - 정한 일: 기록지에 적은 것 + AI가 보탠 것. 없으면 「정한 일 없음」.
 * - 교사 메모: 기록지 「교사만」 칸 + 일지에만 남기는 메모. 공유본에는 들어가지 않습니다.
 */
export function draftJournal(state: TeacherState): Pick<TeacherState, 'rows' | 'teacherMemos'> {
  const rows = perArea((area) => {
    const memos = state.home[area].map((m) => m.trim()).filter(Boolean)
    const agreed = state.agreed[area].map((m) => m.trim()).filter(Boolean)
    const base = JOURNAL_ROWS[area]
    const home = same(memos, RECORD_HOME[area]) ? base.home : memos.join(' ')
    const extra = (AI_EXTRA_ACTIONS[area] ?? []).filter((x) => !agreed.includes(x))
    return { ...base, home: home || '상담에서 따로 나눈 이야기는 없어요.', actions: [...agreed, ...extra] }
  })
  const memo = state.teacherMemo.trim()
  const teacherMemos = [
    ...(memo
      ? [`${memo.replace(/\s*학부모 공유본에는 넣지 않음\.?$/, '').replace(/\.\s*$/, '')}(상담 기록지 교사 메모). 공유본에는 넣지 않음.`]
      : []),
    JOURNAL_EXTRA_TEACHER_MEMO,
  ]
  return { rows, teacherMemos }
}

/* ---------- 저장 값 확인 ---------- */

const areaRecord = (data: unknown, ok: (v: unknown) => boolean) =>
  isObject(data) && AREAS.every((a) => ok(data[a]))

function isCheck(data: unknown) {
  return isObject(data) && typeof data.id === 'string' && typeof data.text === 'string' && typeof data.on === 'boolean' && AREAS.includes(data.area as AreaId)
}

function isRow(data: unknown) {
  return (
    isObject(data) &&
    typeof data.title === 'string' &&
    typeof data.school === 'string' &&
    typeof data.home === 'string' &&
    isStringArray(data.actions)
  )
}

function isNote(data: unknown) {
  return (
    isObject(data) &&
    ['id', 'date', 'via', 'text'].every((k) => typeof data[k] === 'string') &&
    AREAS.includes(data.area as AreaId) &&
    (data.by === 'parent' || data.by === 'teacher')
  )
}

export function isTeacherState(data: unknown): data is TeacherState {
  if (!isObject(data)) return false
  return (
    [1, 2, 3, 4].includes(data.step as number) &&
    ['prepared', 'present', 'started', 'finished', 'shared'].every((k) => typeof data[k] === 'boolean') &&
    isObject(data.info) &&
    ['when', 'how', 'by', 'who', 'topic'].every((k) => typeof (data.info as Record<string, unknown>)[k] === 'string') &&
    typeof data.headline === 'string' &&
    Array.isArray(data.checks) &&
    data.checks.every(isCheck) &&
    areaRecord(data.schoolSummary, (v) => typeof v === 'string') &&
    areaRecord(data.home, isStringArray) &&
    areaRecord(data.agreed, isStringArray) &&
    ['parentQ', 'other', 'teacherMemo', 'summary', 'next'].every((k) => typeof data[k] === 'string') &&
    areaRecord(data.rows, isRow) &&
    isStringArray(data.teacherMemos) &&
    Array.isArray(data.after) &&
    data.after.every(isNote)
  )
}
