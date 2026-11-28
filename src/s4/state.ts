import { DEFAULT_PICKS, NEXT_PICK_IDS, NEXT_PRACTICES, REACTIONS, SCENES, type ReactionId, type SceneId } from './v04.ts'

// 학부모 화면 안에서만 쓰는 진행 상태. 교사 화면은 이 값을 읽지 않습니다.
const S4_STATE_KEY = 'sel-s4-parent'

/** 0 오늘의 실천 · 1 반응 남기기 · 2 돌아보기 · 3 다음 정하기 · 4 완료 */
export type S4Step = 0 | 1 | 2 | 3 | 4

export const STEP_TITLES = ['오늘의 실천', '반응 남기기', '돌아보기', '다음 정하기'] as const

export type S4State = {
  v: 3
  step: S4Step
  scene: SceneId | null
  reaction: ReactionId | null
  childWords: string
  reflect: string
  /** 「계속 살릴 점 / 다르게 해 볼 점」에서 고른 후보 id */
  picks: string[]
  /** NEXT_PRACTICES 안의 위치. null이면 아직 기본 추천 */
  nextIndex: number | null
  /** 「선생님께 물을 질문으로 남기기」를 펼쳤는지 */
  askOpen: boolean
  teacherQuestion: string
}

export function initialState(): S4State {
  // 피그마 4-1처럼 첫 카드(잠들기 전 이야기)를 골라 둔 채로 시작합니다.
  return { v: 3, step: 0, scene: 'bed', reaction: null, childWords: '', reflect: '', picks: [...DEFAULT_PICKS], nextIndex: null, askOpen: false, teacherQuestion: '' }
}

/** 오늘 고른 장면이 아닌 후보들(순서 유지). */
export function nextChoices(scene: SceneId | null) {
  const list = NEXT_PRACTICES.filter((item) => item.scene !== scene)
  return list.length ? list : NEXT_PRACTICES
}

export function currentNext(state: S4State) {
  const list = nextChoices(state.scene)
  return list[(state.nextIndex ?? 0) % list.length]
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
    // 예전 판(v2 이하) 저장값은 쓰지 않고 새로 시작합니다.
    if (!data || typeof data !== 'object' || data.v !== 3) return base
    const scene = SCENES.some((item) => item.id === data.scene) ? (data.scene as SceneId) : base.scene
    const reaction = REACTIONS.some((item) => item.id === data.reaction) ? (data.reaction as ReactionId) : null
    const nextIndex = typeof data.nextIndex === 'number' && Number.isInteger(data.nextIndex) && data.nextIndex >= 0 ? data.nextIndex : null
    const state: S4State = {
      v: 3,
      step: 0,
      scene,
      reaction,
      childWords: str(data.childWords),
      reflect: str(data.reflect),
      picks: Array.isArray(data.picks) ? data.picks.filter((id): id is string => NEXT_PICK_IDS.includes(id as string)) : base.picks,
      nextIndex,
      askOpen: data.askOpen === true,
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
