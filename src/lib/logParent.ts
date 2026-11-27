// 진행자용 관찰 기록 — 과업 #1 학부모 리포트(FF01·FF02)와 AI 대화(FF10).
// sourceLog.ts 와 같은 방식으로 localStorage 한 키에 숫자를 모읍니다. 참여자 화면에는 보이지 않습니다.
import type { WonderId } from '../data/mockExplain.ts'

const PARENT_LOG_KEY = 'sel-parent-log'

export type ParentLog = {
  // FF01
  recordOpens: number // 「기록 보기」로 관찰 기록 시트를 연 횟수 (어디서 열든)
  areaOpens: number // 영역 카드를 펼친 횟수
  // FF02
  scopeOpens: number // 「알 수 있는 것 / 알기 어려운 것」 상자를 연 횟수
  wonderPicks: Record<WonderId, number> // 고른 궁금증 유형
  contactOpens: number // 문의처 카드를 펼친 횟수
  homeMemos: number // 「집과 학교」 메모를 저장한 횟수
  explainToChat: number // FF02 → FF10(AI에게 더 묻기)으로 넘어간 횟수
  // FF10
  chatOpens: number // AI 대화를 연 횟수
  chatQuestions: number // AI에게 한 질문 수 (칩 + 직접 입력)
  chatFreeText: number // 그 가운데 직접 입력한 질문 수
  chatRecordOpens: number // 답변의 참고 기록 태그를 연 횟수
  easierRequests: number // 「더 쉽게」 요청 수
  exampleRequests: number // 「예를 들어」 요청 수
  refusals: number // 판단 거절 답을 받은 수
  // 선생님께 남긴 질문 (FF10 정리 + 리포트 아래 「선생님께 질문 남기기」)
  questionsSent: number
  questionsEdited: number // 초안을 고쳐서 남긴 수
}

function empty(): ParentLog {
  return {
    recordOpens: 0,
    areaOpens: 0,
    scopeOpens: 0,
    wonderPicks: { again: 0, home: 0, feeling: 0, expert: 0 },
    contactOpens: 0,
    homeMemos: 0,
    explainToChat: 0,
    chatOpens: 0,
    chatQuestions: 0,
    chatFreeText: 0,
    chatRecordOpens: 0,
    easierRequests: 0,
    exampleRequests: 0,
    refusals: 0,
    questionsSent: 0,
    questionsEdited: 0,
  }
}

type CountKey = Exclude<keyof ParentLog, 'wonderPicks'>

export function loadParentLog(): ParentLog {
  const base = empty()
  let raw: string | null = null
  try {
    raw = localStorage.getItem(PARENT_LOG_KEY)
  } catch {
    return base
  }
  if (!raw) return base
  try {
    const data = JSON.parse(raw) as Partial<ParentLog> | null
    if (!data || typeof data !== 'object') return base
    for (const key of Object.keys(base) as (keyof ParentLog)[]) {
      if (key === 'wonderPicks') continue
      const value = data[key]
      if (typeof value === 'number' && Number.isFinite(value)) base[key] = value
    }
    const picks = data.wonderPicks
    if (picks && typeof picks === 'object') {
      for (const id of Object.keys(base.wonderPicks) as WonderId[]) {
        const value = picks[id]
        if (typeof value === 'number' && Number.isFinite(value)) base.wonderPicks[id] = value
      }
    }
    return base
  } catch {
    return base
  }
}

function save(next: ParentLog) {
  try {
    localStorage.setItem(PARENT_LOG_KEY, JSON.stringify(next))
  } catch {
    // 저장 공간이 막혀도 화면은 그대로 동작합니다.
  }
}

export function countParent(key: CountKey, by = 1) {
  const current = loadParentLog()
  save({ ...current, [key]: current[key] + by })
}

export function countWonder(id: WonderId) {
  const current = loadParentLog()
  save({ ...current, wonderPicks: { ...current.wonderPicks, [id]: current.wonderPicks[id] + 1 } })
}

const WONDER_SHORT: Record<WonderId, string> = {
  again: '다른 때에도',
  home: '집과 학교',
  feeling: '그때 마음',
  expert: '전문 상담',
}

/** 진행자 화면에 붙일 항목 (라벨, 값 읽기). */
export const PARENT_LOG_ITEMS: { group: string; label: string; read: (log: ParentLog) => string | number }[] = [
  { group: 'FF01', label: '관찰 기록 시트를 연 횟수', read: (log) => log.recordOpens },
  { group: 'FF01', label: '영역 카드를 펼친 횟수', read: (log) => log.areaOpens },
  { group: 'FF02', label: '「알 수 있는 것 / 알기 어려운 것」을 연 횟수', read: (log) => log.scopeOpens },
  {
    group: 'FF02',
    label: '고른 궁금증 유형',
    read: (log) =>
      (Object.keys(WONDER_SHORT) as WonderId[]).map((id) => `${WONDER_SHORT[id]} ${log.wonderPicks[id]}`).join(' · '),
  },
  { group: 'FF02', label: '문의처 카드를 연 횟수', read: (log) => log.contactOpens },
  { group: 'FF02', label: '집과 학교 메모를 저장한 횟수', read: (log) => log.homeMemos },
  { group: 'FF02', label: 'AI에게 더 묻기로 넘어간 횟수', read: (log) => log.explainToChat },
  { group: 'FF10', label: 'AI 대화를 연 횟수', read: (log) => log.chatOpens },
  { group: 'FF10', label: '질문 수 (직접 입력)', read: (log) => `${log.chatQuestions} (${log.chatFreeText})` },
  { group: 'FF10', label: '답변의 참고 기록을 연 횟수', read: (log) => log.chatRecordOpens },
  { group: 'FF10', label: '「더 쉽게」 / 「예시」 요청 수', read: (log) => `${log.easierRequests} / ${log.exampleRequests}` },
  { group: 'FF10', label: '판단 거절 답을 받은 수', read: (log) => log.refusals },
  { group: 'FF10', label: '선생님께 남긴 질문 수 (고쳐서 남김)', read: (log) => `${log.questionsSent} (${log.questionsEdited})` },
]
