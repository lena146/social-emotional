// 진행자용 관찰 기록 — 과업 #1 학부모 리포트(FF01·FF02)와 AI 대화(FF10).
// sourceLog.ts 와 같은 방식으로 localStorage 한 키에 숫자를 모읍니다. 참여자 화면에는 보이지 않습니다.
// v0.4: 「리포트를 읽는 법」을 없애고 네 영역 카드·기록 지도·더 확인할 곳이 생겨 키를 새로 씁니다.

const PARENT_LOG_KEY = 'sel-parent-log-v4'

export type ParentLog = {
  // FF01
  activityOpens: number // 활동 카드를 눌러 「활동 자세히」를 연 횟수
  recordOpens: number // AI 대화의 참고 기록 등에서 수업 활동 기록 시트를 연 횟수
  // FF02
  glanceTaps: number // 「이번 달 한눈에」 칸을 눌러 요약으로 간 횟수
  mapOpens: number // 「10월 기록 지도」를 펼친 횟수
  scopeToChat: number // 「알 수 있는 범위」의 링크로 AI 대화를 연 횟수
  // FF10
  chatOpens: number // AI 대화를 연 횟수
  chatQuestions: number // AI에게 한 질문 수 (칩 + 직접 입력)
  chatFreeText: number // 그 가운데 직접 입력한 질문 수
  chatRecordOpens: number // 답변의 참고 기록 태그를 연 횟수
  easierRequests: number // 「더 쉽게」 요청 수
  exampleRequests: number // 「예를 들어」 요청 수
  refusals: number // 판단 거절 답을 받은 수
  whomRequests: number // 「더 확인하려면 누구에게 물어보나요?」 질문 수
  draftStarts: number // 선생님께 물을 질문 정리를 시작한 수
  // 선생님께 남긴 질문 (FF10 정리)
  questionsSent: number
  questionsEdited: number // 초안을 고쳐서 남긴 수
}

function empty(): ParentLog {
  return {
    activityOpens: 0,
    recordOpens: 0,
    glanceTaps: 0,
    mapOpens: 0,
    scopeToChat: 0,
    chatOpens: 0,
    chatQuestions: 0,
    chatFreeText: 0,
    chatRecordOpens: 0,
    easierRequests: 0,
    exampleRequests: 0,
    refusals: 0,
    whomRequests: 0,
    draftStarts: 0,
    questionsSent: 0,
    questionsEdited: 0,
  }
}

type CountKey = keyof ParentLog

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
    for (const key of Object.keys(base) as CountKey[]) {
      const value = data[key]
      if (typeof value === 'number' && Number.isFinite(value)) base[key] = value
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

/** 진행자 화면에 붙일 항목 (라벨, 값 읽기). */
export const PARENT_LOG_ITEMS: { group: string; label: string; read: (log: ParentLog) => string | number }[] = [
  { group: 'FF01', label: '활동 카드를 눌러 자세히 본 횟수', read: (log) => log.activityOpens },
  { group: 'FF01', label: '수업 활동 기록 시트를 연 횟수', read: (log) => log.recordOpens },
  { group: 'FF02', label: '「이번 달 한눈에」 칸을 누른 횟수', read: (log) => log.glanceTaps },
  { group: 'FF02', label: '「10월 기록 지도」를 펼친 횟수', read: (log) => log.mapOpens },
  { group: 'FF02', label: '「알 수 있는 범위」 링크로 AI 대화를 연 횟수', read: (log) => log.scopeToChat },
  { group: 'FF10', label: 'AI 대화를 연 횟수', read: (log) => log.chatOpens },
  { group: 'FF10', label: '질문 수 (직접 입력)', read: (log) => `${log.chatQuestions} (${log.chatFreeText})` },
  { group: 'FF10', label: '답변의 참고 기록을 연 횟수', read: (log) => log.chatRecordOpens },
  { group: 'FF10', label: '「더 쉽게」 / 「예시」 요청 수', read: (log) => `${log.easierRequests} / ${log.exampleRequests}` },
  { group: 'FF10', label: '판단 거절 답을 받은 수', read: (log) => log.refusals },
  { group: 'FF10', label: '「누구에게 물어보나요?」 질문 수 / 질문 정리 시작 수', read: (log) => `${log.whomRequests} / ${log.draftStarts}` },
  { group: 'FF10', label: '선생님께 남긴 질문 수 (고쳐서 남김)', read: (log) => `${log.questionsSent} (${log.questionsEdited})` },
]
