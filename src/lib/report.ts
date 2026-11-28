import { HOME_ACTIVITIES, RECORDS, TEACHER_NOTE_DEFAULT, defaultSharedReport, visibleSentences } from '../data/mock.ts'
import { loadSharedReport, type SharedReport } from './storage.ts'

export function fallbackReport(): SharedReport {
  const base = defaultSharedReport()
  return {
    records: base.records,
    sentences: base.sentences,
    homeActivities: base.homeActivities,
    teacherNote: base.teacherNote,
  }
}

const AREA_IDS = new Set<string>(['mind', 'self', 'relation', 'community'])

function isText(value: unknown): value is string {
  return typeof value === 'string'
}

/** 저장된 리포트에서 모양이 깨진 항목을 걸러 냅니다. 남는 기록이 없으면 기본 리포트를 씁니다. */
function sanitize(report: SharedReport): SharedReport | null {
  const records = report.records.filter(
    (record) =>
      record &&
      isText(record.id) &&
      isText(record.date) &&
      isText(record.weekday) &&
      isText(record.activity) &&
      isText(record.content) &&
      AREA_IDS.has(record.area),
  )
  if (records.length === 0) return null
  const sentences = report.sentences.filter(
    (sentence) =>
      sentence &&
      isText(sentence.id) &&
      isText(sentence.text) &&
      isText(sentence.section) &&
      Array.isArray(sentence.evidenceIds),
  )
  const homeActivities = report.homeActivities.filter(
    (item) => item && isText(item.id) && isText(item.title) && isText(item.how) && isText(item.why),
  )
  return { records, sentences, homeActivities, teacherNote: report.teacherNote }
}

export function readParentReport(): SharedReport {
  let stored: SharedReport | null = null
  try {
    stored = loadSharedReport()
  } catch {
    stored = null
  }
  return (stored && sanitize(stored)) ?? fallbackReport()
}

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
