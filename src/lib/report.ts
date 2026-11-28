import { HOME_ACTIVITIES, RECORDS, TEACHER_NOTE_DEFAULT, visibleSentences } from '../data/mock.ts'
import type { SharedReport } from './storage.ts'

// 학부모 화면은 이 값을 읽지 않습니다(고정 예시 데이터, src/data/parentReport.ts). 교사 화면 안에서만 씁니다.

/**
 * 교사 화면 상태 → 학부모에게 보낼 리포트.
 * - 기록: 1단계에서 고르고 4단계에서 공개한 것만.
 * - 문장: 고른 기록으로 보이는 문장 가운데, 고친 문장은 고친 글로. 출처를 뺀 문장은 남은 출처만 붙이고,
 *   출처가 하나도 남지 않으면 리포트에서 뺍니다.
 */
export function composeSharedReport(input: {
  selectedIds: string[]
  sharedIds: string[]
  sentenceText: Record<string, string>
  removedSources: Record<string, string[]>
}): SharedReport {
  const selected = new Set(input.selectedIds)
  const shared = new Set(input.sharedIds)
  const records = RECORDS.filter((record) => selected.has(record.id) && shared.has(record.id)).map((record) => ({ ...record }))
  const sentences = visibleSentences(input.selectedIds)
    .map((sentence) => {
      const removed = new Set(input.removedSources[sentence.id] ?? [])
      return {
        ...sentence,
        text: input.sentenceText[sentence.id] ?? sentence.text,
        evidenceIds: sentence.evidenceIds.filter((id) => !removed.has(id)),
      }
    })
    .filter((sentence) => sentence.evidenceIds.some((id) => selected.has(id)))

  return {
    records,
    sentences,
    homeActivities: HOME_ACTIVITIES.map((item) => ({ ...item })),
    teacherNote: TEACHER_NOTE_DEFAULT,
  }
}
