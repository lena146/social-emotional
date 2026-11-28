import type { DraftSentence, HomeActivity, SelRecord } from '../data/mock.ts'

/** 교사 화면이 공유 단계의 리포트를 이 키에 저장합니다. 학부모 화면은 읽지 않습니다(고정 예시 데이터). */
export const SHARED_REPORT_KEY = 'sel-shared-report-v3'

export type SharedReport = {
  records: SelRecord[]
  sentences: DraftSentence[]
  homeActivities: HomeActivity[]
  teacherNote: string
}

export function saveSharedReport(report: SharedReport) {
  localStorage.setItem(SHARED_REPORT_KEY, JSON.stringify(report))
}

export function resetExperiment() {
  localStorage.clear()
}
