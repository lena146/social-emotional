import { ACTIVITIES_BY_GOAL, ALL_STUDENTS, GENERIC_ADJUSTS, STUDENTS, STUDENT_BY_ID, type ClassActivity, type GoalId } from './v04.ts'

const S3_STATE_KEY = 's3-teacher'

/** 1 목표 정하기 · 2 활동 고르기 · 3 계획 확정 */
export type S3Step = 1 | 2 | 3

export type S3State = {
  v: 3
  step: S3Step
  done: boolean
  goal: GoalId
  /** 「+ 목표 직접 쓰기」로 쓴 목표 */
  customGoal: string | null
  /** 개별 목표를 둘 학생 */
  checked: string[]
  /** 제안이 없는 학생에게 선생님이 쓴 개별 목표 */
  typedGoals: Record<string, string>
  /** 3-2 반 전체 활동 목록(제안 + 자료실 + 다시 제안). 목표가 바뀌면 그 목표의 제안으로 새로 시작합니다. */
  listGoal: GoalId
  list: ClassActivity[]
  picked: string[]
  libraryFound: boolean
  /** 「다시 제안받기」로 새로 나온 활동 (표시용 「✦ 새 제안」) */
  fresh: string[]
  /** 학생별로 고른 조정 */
  adjustPicks: Record<string, string[]>
  /** 3-3에서 그 자리에서 고친 문장 */
  edits: Record<string, string>
}

export function activitiesFor(goal: GoalId) {
  const list = ACTIVITIES_BY_GOAL[goal]
  return { list: [...list], picked: list.filter((a) => a.picked).map((a) => a.id) }
}

export function adjustsOf(id: string) {
  return STUDENT_BY_ID.get(id)?.adjusts ?? GENERIC_ADJUSTS
}

export function initialS3State(): S3State {
  const { list, picked } = activitiesFor('g-self')
  const adjustPicks: Record<string, string[]> = {}
  for (const s of STUDENTS) adjustPicks[s.id] = adjustsOf(s.id).filter((a) => a.picked).map((a) => a.id)
  return {
    v: 3,
    step: 1,
    done: false,
    goal: 'g-self',
    customGoal: null,
    checked: STUDENTS.filter((s) => s.flagged).map((s) => s.id),
    typedGoals: {},
    listGoal: 'g-self',
    list,
    picked,
    libraryFound: false,
    fresh: [],
    adjustPicks,
    edits: {},
  }
}

const IDS = new Set(ALL_STUDENTS.map((s) => s.id))
const GOAL_IDS = new Set<string>(['g-self', 'g-rel', 'g-com', 'custom'])

function strArr(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : []
}

function strRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(value)) if (typeof v === 'string') out[k] = v
  return out
}

function validActivity(value: unknown): value is ClassActivity {
  if (!value || typeof value !== 'object') return false
  const a = value as Record<string, unknown>
  return typeof a.id === 'string' && typeof a.title === 'string' && typeof a.chip === 'string' && typeof a.why === 'string' && Array.isArray(a.weeks)
}

export function loadS3State(): S3State {
  const base = initialS3State()
  try {
    const raw = localStorage.getItem(S3_STATE_KEY)
    if (!raw) return base
    const data = JSON.parse(raw) as Partial<S3State> | null
    // v2 이전(AI와 대화하며 계획 다듬기) 저장값은 쓰지 않고 새로 시작합니다.
    if (!data || data.v !== 3) return base
    const goal = GOAL_IDS.has(data.goal as string) ? (data.goal as GoalId) : base.goal
    const customGoal = typeof data.customGoal === 'string' && data.customGoal.trim() ? data.customGoal : null
    const list = Array.isArray(data.list) ? data.list.filter(validActivity) : []
    const adjustPicks: Record<string, string[]> = {}
    if (data.adjustPicks && typeof data.adjustPicks === 'object') {
      for (const [k, v] of Object.entries(data.adjustPicks)) if (IDS.has(k)) adjustPicks[k] = strArr(v)
    }
    const step = data.step === 2 || data.step === 3 ? data.step : 1
    return {
      v: 3,
      step,
      done: step === 3 && data.done === true,
      goal: goal === 'custom' && !customGoal ? base.goal : goal,
      customGoal,
      checked: strArr(data.checked).filter((id) => IDS.has(id)),
      typedGoals: strRecord(data.typedGoals),
      listGoal: GOAL_IDS.has(data.listGoal as string) && list.length > 0 ? (data.listGoal as GoalId) : base.listGoal,
      list: list.length > 0 ? list : base.list,
      picked: list.length > 0 ? strArr(data.picked) : base.picked,
      libraryFound: data.libraryFound === true,
      fresh: strArr(data.fresh),
      adjustPicks: { ...base.adjustPicks, ...adjustPicks },
      edits: strRecord(data.edits),
    }
  } catch {
    return base
  }
}

export function saveS3State(state: S3State) {
  try {
    localStorage.setItem(S3_STATE_KEY, JSON.stringify(state))
  } catch {
    // 저장이 막혀도 화면은 계속 동작합니다.
  }
}
