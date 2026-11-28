// 과업 #2 상담(FF09·FF10) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다.
// v0.3에서 화면이 바뀌어 키를 새로 씁니다(옛 s2-log 값은 읽지 않음).
const S2_LOG_KEY = 's2-log-v3'

export type S2Log = {
  /** 교사: 보낼 때 담은 주제 수 */
  topicsSent: number
  /** 교사: 보낼 때 고른 자료 수 */
  materialsSent: number
  /** 교사: 보낼 때 고른 「물어볼 점」 칩 수 */
  asksSent: number
  /** 교사: 추천 주제의 자료 체크를 바꾼 횟수 */
  materialToggles: number
  /** 교사: 직접 만든 주제 수 */
  customTopics: number
  /** 교사: 고친 질문 id */
  editedQuestionIds: string[]
  /** 교사: 직접 추가한 질문 수 */
  addedQuestions: number
  /** 교사: AI 상담 요약을 고쳤는지 (0/1) */
  summaryEdited: number
  /** 교사: 공유할 때 나눈 내용을 적은 질문 수 */
  recordedQuestions: number
  /** 교사: 공유할 때 적은 정한 일(학교·가정) 칸 수 */
  actionCount: number
  /** 학부모: 보낼 때 채운 칸 수 (0~2) */
  parentAnswered: number
  /** 학부모: 상담 자세히에서 「자료별」 탭을 연 횟수 */
  parentMaterialTab: number
  /** 학부모: 상담 자세히에서 「할 일」 탭을 연 횟수 */
  parentTodoTab: number
}

const EMPTY: S2Log = {
  topicsSent: 0,
  materialsSent: 0,
  asksSent: 0,
  materialToggles: 0,
  customTopics: 0,
  editedQuestionIds: [],
  addedQuestions: 0,
  summaryEdited: 0,
  recordedQuestions: 0,
  actionCount: 0,
  parentAnswered: 0,
  parentMaterialTab: 0,
  parentTodoTab: 0,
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
    const data = raw ? (JSON.parse(raw) as Partial<S2Log> | null) : null
    if (!data || typeof data !== 'object') return { ...EMPTY, editedQuestionIds: [] }
    return {
      topicsSent: num(data.topicsSent),
      materialsSent: num(data.materialsSent),
      asksSent: num(data.asksSent),
      materialToggles: num(data.materialToggles),
      customTopics: num(data.customTopics),
      editedQuestionIds: ids(data.editedQuestionIds),
      addedQuestions: num(data.addedQuestions),
      summaryEdited: num(data.summaryEdited),
      recordedQuestions: num(data.recordedQuestions),
      actionCount: num(data.actionCount),
      parentAnswered: num(data.parentAnswered),
      parentMaterialTab: num(data.parentMaterialTab),
      parentTodoTab: num(data.parentTodoTab),
    }
  } catch {
    return { ...EMPTY, editedQuestionIds: [] }
  }
}

function update(change: (log: S2Log) => S2Log) {
  try {
    localStorage.setItem(S2_LOG_KEY, JSON.stringify(change(loadS2Log())))
  } catch {
    // 저장 공간을 못 쓰는 환경에서는 기록만 건너뜁니다.
  }
}

export const logS2 = {
  sent: (topics: number, materials: number, asks: number) =>
    update((log) => ({ ...log, topicsSent: topics, materialsSent: materials, asksSent: asks })),
  materialToggle: () => update((log) => ({ ...log, materialToggles: log.materialToggles + 1 })),
  customTopic: () => update((log) => ({ ...log, customTopics: log.customTopics + 1 })),
  questionEdit: (id: string) =>
    update((log) => ({
      ...log,
      editedQuestionIds: log.editedQuestionIds.includes(id) ? log.editedQuestionIds : [...log.editedQuestionIds, id],
    })),
  questionAdd: () => update((log) => ({ ...log, addedQuestions: log.addedQuestions + 1 })),
  summaryEdit: () => update((log) => ({ ...log, summaryEdited: 1 })),
  shared: (recorded: number, actions: number) =>
    update((log) => ({ ...log, recordedQuestions: recorded, actionCount: actions })),
  parentAnswered: (count: number) => update((log) => ({ ...log, parentAnswered: count })),
  parentTab: (tab: 'material' | 'todo') =>
    update((log) =>
      tab === 'material'
        ? { ...log, parentMaterialTab: log.parentMaterialTab + 1 }
        : { ...log, parentTodoTab: log.parentTodoTab + 1 },
    ),
}

/** 진행자 화면에 붙일 표시 항목 */
export const S2_LOG_ITEMS: { label: string; read: (log: S2Log) => number }[] = [
  { label: '교사 · 보낸 주제 수', read: (log) => log.topicsSent },
  { label: '교사 · 보낸 자료 수', read: (log) => log.materialsSent },
  { label: '교사 · 고른 「물어볼 점」 수', read: (log) => log.asksSent },
  { label: '교사 · 자료 체크를 바꾼 횟수', read: (log) => log.materialToggles },
  { label: '교사 · 직접 만든 주제 수', read: (log) => log.customTopics },
  { label: '교사 · 고친 질문 수', read: (log) => log.editedQuestionIds.length },
  { label: '교사 · 직접 추가한 질문 수', read: (log) => log.addedQuestions },
  { label: '교사 · AI 상담 요약을 고쳤는지(1=예)', read: (log) => log.summaryEdited },
  { label: '교사 · 나눈 내용을 적은 질문 수', read: (log) => log.recordedQuestions },
  { label: '교사 · 적은 정한 일 칸 수', read: (log) => log.actionCount },
  { label: '학부모 · 보낼 때 채운 칸 수', read: (log) => log.parentAnswered },
  { label: '학부모 · 「자료별」 탭을 연 횟수', read: (log) => log.parentMaterialTab },
  { label: '학부모 · 「할 일」 탭을 연 횟수', read: (log) => log.parentTodoTab },
]
