import { isObject } from '../storage.ts'

export type Screen = 'items' | 'sent' | 'history' | 'record' | 'done'
export type RecordTab = 'summary' | 'material' | 'todo'

export type ParentState = {
  screen: Screen
  /** 「선생님이 궁금한 점」에 쓴 답 */
  home: string
  /** 선생님께 묻고 싶은 점 (선택) */
  ask: string
  tab: RecordTab
}

export const SCREENS: Screen[] = ['items', 'sent', 'history', 'record', 'done']

export function initialParentState(): ParentState {
  return { screen: 'items', home: '', ask: '', tab: 'summary' }
}

export function answeredCount(state: Pick<ParentState, 'home' | 'ask'>) {
  return (state.home.trim() ? 1 : 0) + (state.ask.trim() ? 1 : 0)
}

export function isParentState(data: unknown): data is ParentState {
  return (
    isObject(data) &&
    SCREENS.includes(data.screen as Screen) &&
    typeof data.home === 'string' &&
    typeof data.ask === 'string' &&
    (data.tab === 'summary' || data.tab === 'material' || data.tab === 'todo')
  )
}
