import type { AreaId } from '../../data/mock.ts'
import { DEFAULT_SHARED_ITEMS, resolveSharedItem } from '../../data/mockS2.ts'
import type { HomeView } from '../../data/mockS2.ts'
import { isObject } from '../storage.ts'

export type Answer = { homeView: HomeView | ''; note: string; question: string }

export type ParentState = {
  screen: 'home' | 'items' | 'sent' | 'record' | 'done'
  index: number
  answers: Record<string, Answer>
  confirm: '' | 'ok' | 'differ'
  differText: string
}

export const ITEMS = DEFAULT_SHARED_ITEMS.map((item) => {
  const resolved = resolveSharedItem(item)
  const section = resolved.sentence?.section ?? ''
  const area: AreaId = section.startsWith('area-')
    ? (section.slice(5) as AreaId)
    : (resolved.records[0]?.area ?? 'mind')
  return { ...resolved, area, words: resolved.records.find((r) => r.childWords)?.childWords }
})

export const EMPTY_ANSWER: Answer = { homeView: '', note: '', question: '' }

export function initialParentState(): ParentState {
  return { screen: 'home', index: 0, answers: {}, confirm: '', differText: '' }
}

export function isAnswered(answer: Answer | undefined) {
  return Boolean(answer && (answer.homeView || answer.note.trim() || answer.question.trim()))
}

function isAnswer(data: unknown): data is Answer {
  return (
    isObject(data) &&
    (data.homeView === '' || data.homeView === 'similar' || data.homeView === 'different' || data.homeView === 'unsure') &&
    typeof data.note === 'string' &&
    typeof data.question === 'string'
  )
}

export function isParentState(data: unknown): data is ParentState {
  return (
    isObject(data) &&
    ['home', 'items', 'sent', 'record', 'done'].includes(data.screen as string) &&
    typeof data.index === 'number' &&
    Number.isInteger(data.index) &&
    data.index >= 0 &&
    data.index < ITEMS.length &&
    isObject(data.answers) &&
    Object.values(data.answers).every(isAnswer) &&
    (data.confirm === '' || data.confirm === 'ok' || data.confirm === 'differ') &&
    typeof data.differText === 'string'
  )
}
