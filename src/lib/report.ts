import {
  HOME_ACTIVITIES,
  RECORDS,
  TEACHER_NOTE_DEFAULT,
  defaultSharedReport,
  visibleSentences,
} from '../data/mock.ts'
import type { AreaId, HomeActivity } from '../data/mock.ts'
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

export function composeSharedReport(input: {
  selectedIds: string[]
  sharedIds: string[]
  areaById: Record<string, AreaId>
  sentenceText: Record<string, string>
  deletedIds: string[]
  homeActivities: HomeActivity[]
  teacherNote: string
}): SharedReport {
  const selected = new Set(input.selectedIds)
  const shared = new Set(input.sharedIds)
  const deleted = new Set(input.deletedIds)
  const records = RECORDS.filter((record) => selected.has(record.id) && shared.has(record.id)).map(
    (record) => ({ ...record, area: input.areaById[record.id] ?? record.area }),
  )
  const ids = records.map((record) => record.id)
  const sentences = visibleSentences(ids)
    .filter((sentence) => !deleted.has(sentence.id))
    .map((sentence) => ({ ...sentence, text: input.sentenceText[sentence.id] ?? sentence.text }))

  return {
    records,
    sentences,
    homeActivities: input.homeActivities,
    teacherNote: input.teacherNote,
  }
}

export function initialHomeActivities(): HomeActivity[] {
  return HOME_ACTIVITIES.map((item) => ({ ...item }))
}

export const initialTeacherNote = TEACHER_NOTE_DEFAULT
