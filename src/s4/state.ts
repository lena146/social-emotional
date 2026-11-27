import { NEXT_FIELDS, PRACTICE_CARDS, type NextFieldId } from '../data/mockS4.ts'

const S4_STATE_KEY = 'sel-s4-parent'

/** 0 실천 고르기 · 1 첫마디 · 2 아이 반응 · 3 돌아보기 · 4 다음 정하기 · 5 완료 */
export type S4Step = 0 | 1 | 2 | 3 | 4 | 5

export const STEP_LABELS = ['실천 고르기', '첫마디', '아이 반응', '돌아보기', '다음 정하기'] as const

export type S4State = {
  step: S4Step
  cardId: string | null
  firstWord: string
  lookSeen: boolean // 살펴볼 질문을 한 번이라도 열었는지
  lookAnswers: Record<string, string>
  seen: string
  thought: string
  reflectAnswers: Record<string, string>
  next: Record<NextFieldId, string>
  askTeacher: boolean
  teacherQuestion: string | null // null이면 아직 AI 초안 그대로
  teacherSaved: boolean
}

export function emptyNext(): Record<NextFieldId, string> {
  return Object.fromEntries(NEXT_FIELDS.map((field) => [field.id, ''])) as Record<NextFieldId, string>
}

export function initialState(): S4State {
  return {
    step: 0,
    cardId: null,
    firstWord: '',
    lookSeen: false,
    lookAnswers: {},
    seen: '',
    thought: '',
    reflectAnswers: {},
    next: emptyNext(),
    askTeacher: false,
    teacherQuestion: null,
    teacherSaved: false,
  }
}

function str(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function strMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  )
}

export function loadS4State(): S4State {
  const base = initialState()
  try {
    const raw = localStorage.getItem(S4_STATE_KEY)
    if (!raw) return base
    const data = JSON.parse(raw) as Partial<S4State> | null
    if (!data || typeof data !== 'object') return base
    const cardId = PRACTICE_CARDS.some((card) => card.id === data.cardId) ? (data.cardId as string) : null
    const next = { ...emptyNext(), ...strMap(data.next) } as Record<NextFieldId, string>
    const state: S4State = {
      step: base.step,
      cardId,
      firstWord: str(data.firstWord),
      lookSeen: data.lookSeen === true,
      lookAnswers: strMap(data.lookAnswers),
      seen: str(data.seen),
      thought: str(data.thought),
      reflectAnswers: strMap(data.reflectAnswers),
      next,
      askTeacher: data.askTeacher === true,
      teacherQuestion: typeof data.teacherQuestion === 'string' ? data.teacherQuestion : null,
      teacherSaved: data.teacherSaved === true,
    }
    state.step = clampStep(data.step, state)
    return state
  } catch {
    return base
  }
}

/** 저장된 단계가 앞 단계의 필수 입력 없이 열리지 않도록 되돌립니다. */
function clampStep(value: unknown, state: S4State): S4Step {
  const wanted = typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 5 ? value : 0
  if (wanted >= 1 && !state.cardId) return 0
  if (wanted >= 2 && !state.firstWord.trim()) return 1
  if (wanted >= 3 && !state.seen.trim()) return 2
  if (wanted >= 5 && !state.next.next.trim()) return 4
  return wanted as S4Step
}

export function saveS4State(state: S4State) {
  try {
    localStorage.setItem(S4_STATE_KEY, JSON.stringify(state))
  } catch {
    // 저장 공간을 쓸 수 없으면 화면 안에서만 유지합니다.
  }
}

export function clearS4State() {
  try {
    localStorage.removeItem(S4_STATE_KEY)
  } catch {
    // 무시
  }
}

export function countAnswered(answers: Record<string, string>) {
  return Object.values(answers).filter((value) => value.trim()).length
}
