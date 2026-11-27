/** 과업 #1 교사(FF01) 진행자 관찰용 기록. 공유하는 순간의 상태를 한 번 남깁니다. */
const KEY = 'sel-s1-teacher-log'

export type S1TeacherLog = {
  selectedRecords: number
  aiAreaKept: number
  aiAreaChanged: number
  editedSentences: number
  deletedSentences: number
  hiddenRecords: number
  sharedAt: string
}

export function loadS1TeacherLog(): S1TeacherLog | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as S1TeacherLog
    if (!data || typeof data.selectedRecords !== 'number') return null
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
  { label: 'AI 영역 제안 그대로 확인', read: (log) => `${log.aiAreaKept}건` },
  { label: 'AI 영역 제안 바꿈', read: (log) => `${log.aiAreaChanged}건` },
  { label: '고친 문장', read: (log) => `${log.editedSentences}개` },
  { label: '삭제한 문장', read: (log) => `${log.deletedSentences}개` },
  { label: '학부모에게 숨긴 출처 기록', read: (log) => `${log.hiddenRecords}건` },
]
