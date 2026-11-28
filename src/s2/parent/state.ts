import { isObject, isStringArray, isStringRecord } from '../storage.ts'
import { DEFAULT_CHIPS, initialAnswers, type AddedNote } from './v04.ts'

/**
 * 학부모 #2 상담 화면 단계 (v0.4)
 * notice 2-3 상담 안내 · 미리 답하기 → sent 보낸 뒤 → history 2-7 상담 기록 모음 → record 2-6 상담일지 공유본 → done
 */
export type Screen = 'notice' | 'sent' | 'history' | 'record' | 'done'
export type RecordTab = 'summary' | 'material' | 'todo'

export type ParentState = {
  screen: Screen
  /** 질문 id → 답 */
  answers: Record<string, string>
  /** 고른 궁금한 점 칩 */
  chips: string[]
  /** 궁금한 점 더 적기 */
  extra: string
  /** 일정 확인했어요 / 시간 바꾸기 요청 */
  schedule: 'none' | 'ok' | 'change'
  tab: RecordTab
  /** 상담 뒤 덧붙이기: 이 기기에서 새로 남긴 것 (선생님 쪽으로 가지 않음) */
  notes: AddedNote[]
}

/** 학부모 화면만 쓰는 저장 키. 교사 쪽 키는 읽지 않습니다. */
export const S2_PARENT_V4_KEY = 's2-parent-v4'

export const SCREENS: Screen[] = ['notice', 'sent', 'history', 'record', 'done']

export function initialParentState(): ParentState {
  return { screen: 'notice', answers: initialAnswers(), chips: [...DEFAULT_CHIPS], extra: '', schedule: 'none', tab: 'summary', notes: [] }
}

/** 보낼 때 채운 칸 수 (답 + 고른 칩 + 더 적은 질문) */
export function answeredCount(state: Pick<ParentState, 'answers' | 'chips' | 'extra'>) {
  return Object.values(state.answers).filter((v) => v.trim()).length + state.chips.length + (state.extra.trim() ? 1 : 0)
}

function isNote(data: unknown): data is AddedNote {
  return isObject(data) && typeof data.date === 'string' && typeof data.who === 'string' && typeof data.text === 'string'
}

export function isParentState(data: unknown): data is ParentState {
  return (
    isObject(data) &&
    SCREENS.includes(data.screen as Screen) &&
    isStringRecord(data.answers) &&
    isStringArray(data.chips) &&
    typeof data.extra === 'string' &&
    (data.schedule === 'none' || data.schedule === 'ok' || data.schedule === 'change') &&
    (data.tab === 'summary' || data.tab === 'material' || data.tab === 'todo') &&
    Array.isArray(data.notes) &&
    data.notes.every(isNote)
  )
}
