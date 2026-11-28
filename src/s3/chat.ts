import { ACTIVITIES, AI_TEXT, CHIP_KEYWORDS, type ActivityId, type ChipId } from '../data/mockS3.ts'
import type { Changed, ChatMsg, Plan, ReplyKey } from './state.ts'

/** 직접 쓴 요청을 가장 가까운 칩으로 고릅니다(학부모 대화 chatStore의 matchChip과 같은 방식). 없으면 null. */
export function matchChip(text: string): ChipId | null {
  const lower = text.toLowerCase()
  for (const entry of CHIP_KEYWORDS) {
    if (entry.words.some((word) => lower.includes(word.toLowerCase()))) return entry.id
  }
  return null
}

export type Outcome = { reply: ReplyKey; plan: Plan; changed: Changed[]; undoable: boolean }

/** 각본: 지금 계획 + 요청 → AI 답과 바뀐 계획. */
export function respond(plan: Plan, chip: ChipId | null): Outcome {
  if (chip === 'time') {
    const slot = plan.slot === 'morning' ? 'closing' : 'morning'
    return { reply: slot === 'closing' ? 'toClosing' : 'toMorning', plan: { ...plan, slot }, changed: ['time', 'method'], undoable: true }
  }
  if (chip === 'easy') {
    if (plan.activity === 'breath') return { reply: 'alreadyEasy', plan, changed: [], undoable: false }
    return { reply: 'toBreath', plan: { ...plan, activity: 'breath' }, changed: plan.materialFound ? ['title', 'material'] : ['title'], undoable: true }
  }
  if (chip === 'material') {
    // 자료 찾기는 앞 변경의 노란 표시와 「좋아요/되돌리기」를 그대로 둡니다(시안 10-B).
    return { reply: 'material', plan: { ...plan, materialFound: true }, changed: [], undoable: false }
  }
  return { reply: 'clarify', plan, changed: [], undoable: false }
}

export function replyText(msg: Extract<ChatMsg, { role: 'ai' }>): string {
  const activity = ACTIVITIES[msg.activity]
  switch (msg.reply) {
    case 'material':
      return AI_TEXT.material(activity.material.name)
    case 'swap':
      return AI_TEXT.swap(activity.name)
    default:
      return AI_TEXT[msg.reply]
  }
}

export function swapOutcome(plan: Plan, activity: ActivityId): Outcome {
  return { reply: 'swap', plan: { ...plan, activity }, changed: plan.materialFound ? ['title', 'material'] : ['title'], undoable: true }
}

/** 되돌리기: 그 답이 바꾼 자리(시간 자리·활동)만 앞으로 돌리고, 뒤에 찾은 자료는 둡니다. */
export function undoPlan(current: Plan, prev: Plan): Plan {
  return { ...current, slot: prev.slot, activity: prev.activity }
}

export function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
