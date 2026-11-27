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

export function readParentReport(): SharedReport {
  return loadSharedReport() ?? fallbackReport()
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
