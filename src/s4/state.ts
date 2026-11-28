import { NEXT_PICK_IDS, NEXT_PRACTICES, REACTIONS, SCENES, type ReactionId, type SceneId } from '../data/mockS4.ts'

const S4_STATE_KEY = 'sel-s4-parent'

/** 0 오늘의 실천 · 1 반응 남기기 · 2 돌아보기 · 3 다음 정하기 · 4 완료 */
export type S4Step = 0 | 1 | 2 | 3 | 4

export const STEP_TITLES = ['오늘의 실천', '반응 남기기', '돌아보기', '다음 정하기'] as const

export type S4State = {
  v: 2
  step: S4Step
  scene: SceneId | null
  reaction: ReactionId | null
  childWords: string
  reflect: string
  /** 「이번 주를 AI가 정리했어요」에서 고른 후보 id */
  picks: string[]
  /** NEXT_PRACTICES 안의 위치. null이면 아직 기본 추천 */
  nextIndex: number | null
  askTeacher: boolean
  teacherQuestion: string
}

export function initialState(): S4State {
  return { v: 2, step: 0, scene: null, reaction: null, childWords: '', reflect: '', picks: [], nextIndex: null, askTeacher: false, teacherQuestion: '' }
}

/** 오늘 고른 장면이 아닌 첫 추천. */
export function defaultNextIndex(scene: SceneId | null) {
  const index = NEXT_PRACTICES.findIndex((item) => item.scene !== scene)
  return index < 0 ? 0 : index
}

function str(value: unknown) {
  return typeof value === 'string' ? value : ''
}

export function loadS4State(): S4State {
  const base = initialState()
  try {
    const raw = localStorage.getItem(S4_STATE_KEY)
    if (!raw) return base
    const data = JSON.parse(raw) as Partial<S4State> | null
    // v0.2(첫마디 단계가 있던 5단계) 저장값은 쓰지 않고 새로 시작합니다.
    if (!data || typeof data !== 'object' || data.v !== 2) return base
    const scene = SCENES.some((item) => item.id === data.scene) ? (data.scene as SceneId) : null
    const reaction = REACTIONS.some((item) => item.id === data.reaction) ? (data.reaction as ReactionId) : null
    const nextIndex =
      typeof data.nextIndex === 'number' && Number.isInteger(data.nextIndex) && data.nextIndex >= 0 && data.nextIndex < NEXT_PRACTICES.length
        ? data.nextIndex
        : null
    const state: S4State = {
      v: 2,
      step: 0,
      scene,
      reaction,
      childWords: str(data.childWords),
      reflect: str(data.reflect),
      picks: Array.isArray(data.picks) ? data.picks.filter((id): id is string => NEXT_PICK_IDS.includes(id as string)) : [],
      nextIndex,
      askTeacher: data.askTeacher === true,
      teacherQuestion: str(data.teacherQuestion),
    }
    state.step = clampStep(data.step, state)
    return state
  } catch {
    return base
  }
}

/** 앞 단계를 하지 않은 채 뒤 단계가 열리지 않게 되돌립니다. */
function clampStep(value: unknown, state: S4State): S4Step {
  const wanted = typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4 ? value : 0
  if (wanted >= 1 && !state.scene) return 0
  if (wanted >= 2 && !state.reaction) return 1
  return wanted as S4Step
}

export function saveS4State(state: S4State) {
  try {
    localStorage.setItem(S4_STATE_KEY, JSON.stringify(state))
  } catch {
    // 저장 공간을 쓸 수 없으면 화면 안에서만 유지합니다.
  }
}
