import { CHIP_KEYWORDS, CHIP_LABEL, type ChatTopic, type ChipId } from '../../data/mockChat.ts'

// v0.4에서 질문 칩(더 확인할 곳)과 답 모양이 바뀌어 키를 새로 씁니다. 학부모 브라우저 안에서만 쓰는 값입니다.
const CHAT_KEY = 'sel-parent-chat-v4'

export type AnswerKey = ChipId | 'clarify' | 'draftIntro'

export type ChatMsg =
  | { id: string; role: 'user'; text: string; chip: ChipId | null; matched: ChipId | null }
  | { id: string; role: 'ai'; answer: AnswerKey; /** 「선생님께 여쭤 볼까요?」 카드를 닫았는지 */ offerClosed?: boolean }
  | { id: string; role: 'draft'; text: string; original: string; sent: boolean }

/** 대화를 연 자리. 요약(summary)이나 활동(activity-기록 id)에 연결해 저장합니다. */
export type ChatContext = {
  key: string
  topic: ChatTopic
  label: string // 대화창 위에 고정해 보여 줄 제목
  text?: string // 고정해 보여 줄 문장 (문장에서 열었을 때)
  recordIds: string[] // 「어떤 기록?」에 답할 기록
}

const CHIP_IDS = new Set<string>(Object.keys(CHIP_LABEL))
const ANSWER_KEYS = new Set<string>([...CHIP_IDS, 'clarify', 'draftIntro'])

function validMsg(value: unknown): value is ChatMsg {
  if (!value || typeof value !== 'object') return false
  const msg = value as Record<string, unknown>
  if (typeof msg.id !== 'string') return false
  if (msg.role === 'user') {
    return (
      typeof msg.text === 'string' &&
      (msg.chip === null || CHIP_IDS.has(msg.chip as string)) &&
      (msg.matched === null || CHIP_IDS.has(msg.matched as string))
    )
  }
  if (msg.role === 'ai') return ANSWER_KEYS.has(msg.answer as string) && (msg.offerClosed === undefined || typeof msg.offerClosed === 'boolean')
  if (msg.role === 'draft') {
    return typeof msg.text === 'string' && typeof msg.original === 'string' && typeof msg.sent === 'boolean'
  }
  return false
}

function loadAll(): Record<string, ChatMsg[]> {
  try {
    const raw = localStorage.getItem(CHAT_KEY)
    if (!raw) return {}
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    const result: Record<string, ChatMsg[]> = {}
    for (const [key, list] of Object.entries(data as Record<string, unknown>)) {
      if (Array.isArray(list)) result[key] = list.filter(validMsg)
    }
    return result
  } catch {
    return {}
  }
}

export function loadThread(key: string): ChatMsg[] {
  return loadAll()[key] ?? []
}

export function saveThread(key: string, msgs: ChatMsg[]) {
  try {
    const all = loadAll()
    all[key] = msgs
    localStorage.setItem(CHAT_KEY, JSON.stringify(all))
  } catch {
    // 저장이 막혀도 대화는 이어집니다.
  }
}

export function hasThread(key: string) {
  return loadThread(key).length > 0
}

/** 직접 입력한 질문을 가장 가까운 질문 칩으로 고릅니다. 맞는 것이 없으면 null. */
export function matchChip(text: string): ChipId | null {
  const lower = text.toLowerCase()
  for (const entry of CHIP_KEYWORDS) {
    if (entry.words.some((word) => lower.includes(word.toLowerCase()))) return entry.id
  }
  return null
}

export function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
