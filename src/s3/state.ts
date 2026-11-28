import { ACTIVITIES, INITIAL_PLAN, type ActivityId, type Slot } from '../data/mockS3.ts'

const S3_STATE_KEY = 's3-teacher'

/** 1 AI와 계획 세우기 · 2 확정 */
export type S3Step = 1 | 2

export type Plan = { activity: ActivityId; slot: Slot; materialFound: boolean }

/** 마지막 대화로 바뀐 자리(큰 카드에서 노란 표시). */
export type Changed = 'title' | 'time' | 'method' | 'material'

export type ReplyKey = 'greeting' | 'toClosing' | 'toMorning' | 'toBreath' | 'alreadyEasy' | 'material' | 'swap' | 'clarify'

export type ChatMsg =
  | { id: string; role: 'user'; text: string }
  | {
      id: string
      role: 'ai'
      reply: ReplyKey
      /** 이 답에 쓰인 활동(자료 이름·바꾼 활동 이름을 다시 그릴 때) */
      activity: ActivityId
      /** 계획을 바꾼 답이면 바꾸기 전 계획. 「되돌리기」에 씁니다. */
      prev: Plan | null
      status: 'open' | 'liked' | 'undone' | 'none'
    }

export type S3State = {
  v: 2
  step: S3Step
  plan: Plan
  changed: Changed[]
  chat: ChatMsg[]
  done: boolean
}

export function initialS3State(): S3State {
  return {
    v: 2,
    step: 1,
    plan: { ...INITIAL_PLAN, materialFound: false },
    changed: [],
    chat: [{ id: 'g', role: 'ai', reply: 'greeting', activity: INITIAL_PLAN.activity, prev: null, status: 'none' }],
    done: false,
  }
}

const ACTIVITY_IDS = Object.keys(ACTIVITIES)
const REPLIES = new Set<string>(['greeting', 'toClosing', 'toMorning', 'toBreath', 'alreadyEasy', 'material', 'swap', 'clarify'])
const CHANGED = new Set<string>(['title', 'time', 'method', 'material'])

function validPlan(value: unknown): value is Plan {
  if (!value || typeof value !== 'object') return false
  const plan = value as Record<string, unknown>
  return ACTIVITY_IDS.includes(plan.activity as string) && (plan.slot === 'morning' || plan.slot === 'closing') && typeof plan.materialFound === 'boolean'
}

function validMsg(value: unknown): value is ChatMsg {
  if (!value || typeof value !== 'object') return false
  const msg = value as Record<string, unknown>
  if (typeof msg.id !== 'string') return false
  if (msg.role === 'user') return typeof msg.text === 'string'
  if (msg.role !== 'ai') return false
  return (
    REPLIES.has(msg.reply as string) &&
    ACTIVITY_IDS.includes(msg.activity as string) &&
    (msg.prev === null || validPlan(msg.prev)) &&
    ['open', 'liked', 'undone', 'none'].includes(msg.status as string)
  )
}

export function loadS3State(): S3State {
  const base = initialS3State()
  try {
    const raw = localStorage.getItem(S3_STATE_KEY)
    if (!raw) return base
    const data = JSON.parse(raw) as Partial<S3State> | null
    // v1(v0.2 준비 목록 화면) 저장값은 쓰지 않고 새로 시작합니다.
    if (!data || data.v !== 2 || !validPlan(data.plan)) return base
    const chat = Array.isArray(data.chat) ? data.chat.filter(validMsg) : []
    return {
      v: 2,
      step: data.step === 2 ? 2 : 1,
      plan: data.plan,
      changed: Array.isArray(data.changed) ? data.changed.filter((key): key is Changed => CHANGED.has(key as string)) : [],
      chat: chat.length > 0 ? chat : base.chat,
      done: data.step === 2 && data.done === true,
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
