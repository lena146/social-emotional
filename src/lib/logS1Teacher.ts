/** 과업 #1 교사(FF01) 진행자 관찰용 기록. 공유하는 순간의 상태를 한 번 남깁니다. v0.3에서 항목이 바뀌어 키를 새로 씁니다. */
const KEY = 'sel-s1-teacher-log-v3'

export type S1TeacherLog = {
  selectedRecords: number
  /** 「AI가 고른 핵심 기록 5」 가운데 끝까지 담긴 수 */
  aiPicksKept: number
  /** 초안 문장 수 / [적용]한 문장 수 (모두 확인 포함) */
  sentences: number
  appliedSentences: number
  /** [수정 ›]으로 출처를 열어 본 문장 수, 그 가운데 「문장과 맞음」으로 정한 수 */
  sourceOpened: number
  sourceMatched: number
  editedSentences: number
  removedSources: number
  hiddenRecords: number
  sharedAt: string
}

export function loadS1TeacherLog(): S1TeacherLog | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as S1TeacherLog
    if (!data || typeof data.selectedRecords !== 'number' || typeof data.sourceOpened !== 'number') return null
    return data
  } catch {
    return null
  }
}

export function saveS1TeacherLog(log: S1TeacherLog) {
  try {
    localStorage.setItem(KEY, JSON.stringify(log))
  } catch {
    // 저장 공간을 쓸 수 없으면 기록만 건너뜁니다.
  }
}

/** 진행자 화면에 붙일 표시 항목 */
export const S1_TEACHER_LOG_ITEMS: { label: string; read: (log: S1TeacherLog) => string }[] = [
  { label: '고른 기록', read: (log) => `${log.selectedRecords}건` },
  { label: 'AI 핵심 기록 5 가운데 담은 것', read: (log) => `${log.aiPicksKept}건` },
  { label: '적용한 문장 / 초안 문장', read: (log) => `${log.appliedSentences} / ${log.sentences}` },
  { label: '[수정 ›]으로 출처를 연 문장 (문장과 맞음)', read: (log) => `${log.sourceOpened}개 (${log.sourceMatched})` },
  { label: '고친 문장', read: (log) => `${log.editedSentences}개` },
  { label: '뺀 출처', read: (log) => `${log.removedSources}개` },
  { label: '학부모에게 숨긴 기록', read: (log) => `${log.hiddenRecords}건` },
]
