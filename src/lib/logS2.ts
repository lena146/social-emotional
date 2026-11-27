// S2(FF09) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다.
const S2_LOG_KEY = 's2-log'

export type S2Log = {
  /** 교사: 출처 태그에 0.5초 이상 마우스를 올린 횟수 */
  tagHovers: number
  /** 교사: 출처 태그를 누른 횟수 */
  tagClicks: number
  /** 교사: 요약 문장·질문의 "출처 보기"를 눌러 학교·가정 모습을 강조한 횟수 */
  summaryChecks: number
  /** 교사: 고친 AI 요약 문장 id */
  editedSummaryIds: string[]
  /** 교사: 고친 질문 초안 id */
  editedQuestionIds: string[]
  /** 교사: 직접 추가한 질문 수 */
  addedQuestions: number
  /** 교사: 나눈 내용을 적은 질문 수 (공유 시점) */
  memoCount: number
  /** 학부모: "기록 보기"를 연 횟수 (자료 보기 단계) */
  parentRecordOpens: number
  /** 학부모: 답한 항목 수 (보낸 시점) */
  parentAnswered: number
  /** 학부모: 상담 기록에서 연결된 기록을 연 횟수 */
  parentCounselRecordOpens: number
}

const EMPTY: S2Log = {
  tagHovers: 0,
  tagClicks: 0,
  summaryChecks: 0,
  editedSummaryIds: [],
  editedQuestionIds: [],
  addedQuestions: 0,
  memoCount: 0,
  parentRecordOpens: 0,
  parentAnswered: 0,
  parentCounselRecordOpens: 0,
}

function num(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function ids(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export function loadS2Log(): S2Log {
  try {
    const raw = localStorage.getItem(S2_LOG_KEY)
    if (!raw) return { ...EMPTY, editedSummaryIds: [], editedQuestionIds: [] }
    const data = JSON.parse(raw) as Partial<S2Log> | null
    if (!data || typeof data !== 'object') return { ...EMPTY, editedSummaryIds: [], editedQuestionIds: [] }
    return {
      tagHovers: num(data.tagHovers),
      tagClicks: num(data.tagClicks),
      summaryChecks: num(data.summaryChecks),
      editedSummaryIds: ids(data.editedSummaryIds),
      editedQuestionIds: ids(data.editedQuestionIds),
      addedQuestions: num(data.addedQuestions),
      memoCount: num(data.memoCount),
      parentRecordOpens: num(data.parentRecordOpens),
      parentAnswered: num(data.parentAnswered),
      parentCounselRecordOpens: num(data.parentCounselRecordOpens),
    }
  } catch {
    return { ...EMPTY, editedSummaryIds: [], editedQuestionIds: [] }
  }
}

function update(change: (log: S2Log) => S2Log) {
  try {
    localStorage.setItem(S2_LOG_KEY, JSON.stringify(change(loadS2Log())))
  } catch {
    // 저장 공간을 못 쓰는 환경에서는 기록만 건너뜁니다.
  }
}

function addId(list: string[], id: string) {
  return list.includes(id) ? list : [...list, id]
}

export const logS2 = {
  tagHover: () => update((log) => ({ ...log, tagHovers: log.tagHovers + 1 })),
  tagClick: () => update((log) => ({ ...log, tagClicks: log.tagClicks + 1 })),
  summaryCheck: () => update((log) => ({ ...log, summaryChecks: log.summaryChecks + 1 })),
  summaryEdit: (id: string) => update((log) => ({ ...log, editedSummaryIds: addId(log.editedSummaryIds, id) })),
  questionEdit: (id: string) =>
    update((log) => ({ ...log, editedQuestionIds: addId(log.editedQuestionIds, id) })),
  questionAdd: () => update((log) => ({ ...log, addedQuestions: log.addedQuestions + 1 })),
  memoCount: (count: number) => update((log) => ({ ...log, memoCount: count })),
  parentRecordOpen: () => update((log) => ({ ...log, parentRecordOpens: log.parentRecordOpens + 1 })),
  parentAnswered: (count: number) => update((log) => ({ ...log, parentAnswered: count })),
  parentCounselRecordOpen: () =>
    update((log) => ({ ...log, parentCounselRecordOpens: log.parentCounselRecordOpens + 1 })),
}

/** 진행자 화면에 붙일 표시 항목 */
export const S2_LOG_ITEMS: { label: string; read: (log: S2Log) => number }[] = [
  { label: '교사 · 출처 태그에 0.5초 이상 올린 횟수', read: (log) => log.tagHovers },
  { label: '교사 · 출처 태그를 누른 횟수', read: (log) => log.tagClicks },
  { label: '교사 · 요약·질문에서 출처를 확인한 횟수', read: (log) => log.summaryChecks },
  { label: '교사 · 고친 AI 요약 문장 수', read: (log) => log.editedSummaryIds.length },
  { label: '교사 · 고친 질문 수', read: (log) => log.editedQuestionIds.length },
  { label: '교사 · 직접 추가한 질문 수', read: (log) => log.addedQuestions },
  { label: '교사 · 나눈 내용을 적은 질문 수', read: (log) => log.memoCount },
  { label: '학부모 · "기록 보기"를 연 횟수', read: (log) => log.parentRecordOpens },
  { label: '학부모 · 답한 항목 수', read: (log) => log.parentAnswered },
  { label: '학부모 · 상담 기록에서 연결된 기록을 연 횟수', read: (log) => log.parentCounselRecordOpens },
]
