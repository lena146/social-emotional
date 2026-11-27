import { DEFAULT_SHARED_ITEMS, PARENT_INPUTS, QUESTION_DRAFTS, resolveSharedItem } from '../../data/mockS2.ts'
import { isObject, isStringArray, isStringRecord } from '../storage.ts'

export type Question = {
  id: string
  text: string
  why?: string
  recordIds: string[]
  parentInputIds: string[]
  selected: boolean
  custom?: boolean
}

export type TeacherState = {
  step: 1 | 2 | 3
  sent: boolean
  prepTab: 'summary' | 'questions'
  confirmed: boolean
  recordTab: 'memo' | 'share'
  shared: boolean
  /** 고른 리포트 문장 id */
  selected: string[]
  /** 문장 id → 학부모에게 여쭤보고 싶은 점 */
  asks: Record<string, string>
  /** 고친 AI 요약 문장 */
  summaryText: Record<string, string>
  questions: Question[]
  /** 질문 id → 상담에서 나눈 내용 */
  memo: Record<string, string>
  /** 질문 id → 교사가 연결한 출처 기록 (직접 추가한 질문용) */
  links: Record<string, string[]>
  schoolActions: string[]
  homeActions: string[]
  nextCheck: string
}

export function initialTeacherState(): TeacherState {
  return {
    step: 1,
    sent: false,
    prepTab: 'summary',
    confirmed: false,
    recordTab: 'memo',
    shared: false,
    selected: DEFAULT_SHARED_ITEMS.map((item) => item.sentenceId),
    asks: Object.fromEntries(DEFAULT_SHARED_ITEMS.map((item) => [item.sentenceId, item.teacherAsk ?? ''])),
    summaryText: {},
    questions: QUESTION_DRAFTS.map((draft) => ({
      id: draft.id,
      text: draft.text,
      why: draft.why,
      recordIds: draft.recordIds,
      parentInputIds: draft.parentInputIds,
      selected: draft.selectedByDefault,
    })),
    memo: {},
    links: {},
    schoolActions: [''],
    homeActions: [''],
    nextCheck: '',
  }
}

function isQuestion(data: unknown): data is Question {
  return (
    isObject(data) &&
    typeof data.id === 'string' &&
    typeof data.text === 'string' &&
    typeof data.selected === 'boolean' &&
    isStringArray(data.recordIds) &&
    isStringArray(data.parentInputIds)
  )
}

export function isTeacherState(data: unknown): data is TeacherState {
  if (!isObject(data)) return false
  return (
    (data.step === 1 || data.step === 2 || data.step === 3) &&
    typeof data.sent === 'boolean' &&
    (data.prepTab === 'summary' || data.prepTab === 'questions') &&
    typeof data.confirmed === 'boolean' &&
    (data.recordTab === 'memo' || data.recordTab === 'share') &&
    typeof data.shared === 'boolean' &&
    isStringArray(data.selected) &&
    isStringRecord(data.asks) &&
    isStringRecord(data.summaryText) &&
    Array.isArray(data.questions) &&
    data.questions.every(isQuestion) &&
    isStringRecord(data.memo) &&
    isObject(data.links) &&
    Object.values(data.links).every(isStringArray) &&
    isStringArray(data.schoolActions) &&
    isStringArray(data.homeActions) &&
    typeof data.nextCheck === 'string'
  )
}

/** 학부모가 답한 항목 (교사가 무엇을 골랐든 DEFAULT_SHARED_ITEMS 기준) */
export const ANSWERED_ITEMS = DEFAULT_SHARED_ITEMS.map((item, index) => {
  const resolved = resolveSharedItem(item)
  return {
    ...resolved,
    no: index + 1,
    input: PARENT_INPUTS.find((input) => input.itemId === item.id),
  }
})

/** 학부모 입력 id → 항목 번호 */
export function itemNoForInput(inputId: string) {
  return ANSWERED_ITEMS.find((entry) => entry.input?.id === inputId)?.no
}

/** 함께 본 자료에 연결된 기록 id (중복 없이 날짜순) */
export const SHARED_RECORD_IDS = Array.from(new Set(ANSWERED_ITEMS.flatMap((entry) => entry.records.map((r) => r.id)))).sort()
