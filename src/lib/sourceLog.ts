const SOURCE_LOG_KEY = 'sel-source-check'

export type SourceCheckLog = {
  hoverDwells: number
  tagClicks: number
  compareClicks: number
  sentenceIds: string[]
}

const EMPTY: SourceCheckLog = {
  hoverDwells: 0,
  tagClicks: 0,
  compareClicks: 0,
  sentenceIds: [],
}

export function loadSourceCheck(): SourceCheckLog {
  const raw = localStorage.getItem(SOURCE_LOG_KEY)
  if (!raw) return { ...EMPTY, sentenceIds: [] }
  try {
    const data = JSON.parse(raw) as SourceCheckLog
    if (!data || typeof data.hoverDwells !== 'number') return { ...EMPTY, sentenceIds: [] }
    return {
      hoverDwells: data.hoverDwells,
      tagClicks: data.tagClicks,
      compareClicks: data.compareClicks,
      sentenceIds: Array.isArray(data.sentenceIds) ? data.sentenceIds : [],
    }
  } catch {
    return { ...EMPTY, sentenceIds: [] }
  }
}

function save(next: SourceCheckLog) {
  localStorage.setItem(SOURCE_LOG_KEY, JSON.stringify(next))
}

function withSentence(log: SourceCheckLog, sentenceId: string): SourceCheckLog {
  if (log.sentenceIds.includes(sentenceId)) return log
  return { ...log, sentenceIds: [...log.sentenceIds, sentenceId] }
}

export function recordSourceHover(sentenceId: string) {
  const current = loadSourceCheck()
  save(withSentence({ ...current, hoverDwells: current.hoverDwells + 1 }, sentenceId))
}

export function recordSourceClick(sentenceId: string) {
  const current = loadSourceCheck()
  save(withSentence({ ...current, tagClicks: current.tagClicks + 1 }, sentenceId))
}

export function recordSourceCompare() {
  const current = loadSourceCheck()
  save({ ...current, compareClicks: current.compareClicks + 1 })
}
