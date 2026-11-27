import type { DraftSentence, HomeActivity, SelRecord } from '../data/mock.ts'

/** 교사가 공유한 리포트를 이 키에 저장합니다. */
export const SHARED_REPORT_KEY = 'sel-shared-report'

export type SharedReport = {
  records: SelRecord[]
  sentences: DraftSentence[]
  homeActivities: HomeActivity[]
  teacherNote: string
}

export function loadSharedReport(): SharedReport | null {
  const raw = localStorage.getItem(SHARED_REPORT_KEY)
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as SharedReport
    if (!data || !Array.isArray(data.records) || !Array.isArray(data.sentences)) return null
    if (typeof data.teacherNote !== 'string' || !Array.isArray(data.homeActivities)) return null
    return data
  } catch {
    return null
  }
}

export function saveSharedReport(report: SharedReport) {
  localStorage.setItem(SHARED_REPORT_KEY, JSON.stringify(report))
}

export function resetExperiment() {
  localStorage.clear()
}
