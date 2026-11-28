import { useEffect, useState } from 'react'
import { RECORDS, SHEET_BY_RECORD, recordLines } from '../data/mock.ts'
import type { AreaId, DraftSentence } from '../data/mock.ts'
import { ActivitySheet, Button, Card, Chip } from '../ui/index.ts'
import { AREA_DOT, AREA_ORDER, AreaHead, RecordChip, SentenceRow } from './parts.tsx'

const BY_ID = new Map(RECORDS.map((record) => [record.id, record]))

type Props = {
  sentences: DraftSentence[]
  /** 원래 초안 문장 (고친 글과 비교·되돌리기용). */
  originalText: Record<string, string>
  appliedIds: string[]
  removedSources: Record<string, string[]>
  focusId: string | null
  onFocus: (id: string) => void
  onApply: (id: string) => void
  /** 「문장과 맞음」: 적용하고 초안 화면으로 돌아갑니다. */
  onMatch: (id: string) => void
  onText: (id: string, text: string) => void
  onRemoveSource: (id: string, recordId: string) => void
  onRestoreSources: (id: string) => void
}

function areaOf(sentence: DraftSentence): AreaId | null {
  const area = sentence.section.replace('area-', '')
  return (AREA_ORDER as string[]).includes(area) ? (area as AreaId) : null
}

/** T1c 출처 확인·수정: [수정 ›]을 누른 문장이 열린 채, 오른쪽에서 출처 원문과 비교합니다. */
export default function EvidenceStep({
  sentences,
  originalText,
  appliedIds,
  removedSources,
  focusId,
  onFocus,
  onApply,
  onMatch,
  onText,
  onRemoveSource,
  onRestoreSources,
}: Props) {
  const applied = new Set(appliedIds)
  const summary = sentences.find((sentence) => sentence.section === 'summary')
  const areaSentences = sentences.filter((sentence) => areaOf(sentence))
  const focus = areaSentences.find((sentence) => sentence.id === focusId) ?? null
  const focusArea = focus ? areaOf(focus) : null
  const areas = focusArea ? [focusArea, ...AREA_ORDER.filter((area) => area !== focusArea)] : AREA_ORDER

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="flex flex-col gap-3.5 max-lg:order-2">
        {summary ? (
          <section aria-label="한 달 요약" className="rounded-card bg-lav-t px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12.5px] font-bold text-muted">한 달 요약</span>
              {applied.has(summary.id) ? <Chip kind="confirmed" /> : <Chip kind="ai" />}
            </div>
            <p className="mt-1 pr-7 text-[17px] leading-snug font-extrabold text-ink">{summary.text}</p>
          </section>
        ) : null}
        {areas.map((area) => {
          const list = areaSentences.filter((sentence) => areaOf(sentence) === area)
          if (list.length === 0) return null
          const done = list.filter((sentence) => applied.has(sentence.id)).length
          return (
            <Card key={area} className="px-5 py-5">
              <AreaHead area={area} end={`${list.length}문장${done > 0 ? ` · ${done} 적용` : ''}`} />
              <div className="mt-3 flex flex-col gap-1.5">
                {list.map((sentence) => {
                  const noSource = sourcesLeft(sentence, removedSources).length === 0
                  if (sentence.id === focus?.id) {
                    return (
                      <div key={sentence.id} className="rounded-input border-[1.5px] border-ink bg-lav-t px-3 py-2.5 text-sm text-ink" aria-current="true">
                        <p className="pr-7">{sentence.text}</p>
                        <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-card px-2.5 py-px text-[12.5px] leading-5 text-muted">
                          <span aria-hidden className={`size-2 rounded-full ${AREA_DOT[area]}`} />
                          {noSource ? '출처 없음' : '출처 보는 중 ›'}
                        </span>
                      </div>
                    )
                  }
                  if (noSource) {
                    return (
                      <div key={sentence.id} className="flex items-center gap-2 rounded-input border border-dashed border-line-strong px-3 py-2.5 text-sm text-muted">
                        <span className="min-w-0 flex-1 pr-7 line-through">{sentence.text}</span>
                        <Button size="sm" variant="secondary" onClick={() => onFocus(sentence.id)}>
                          출처 보기 ›
                        </Button>
                      </div>
                    )
                  }
                  return (
                    <SentenceRow
                      key={sentence.id}
                      text={sentence.text}
                      applied={applied.has(sentence.id)}
                      onApply={() => onApply(sentence.id)}
                      onEdit={() => onFocus(sentence.id)}
                    />
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="max-lg:order-1 lg:sticky lg:top-6">
        {focus ? (
          <SourcePanel
            key={focus.id}
            sentence={focus}
            original={originalText[focus.id] ?? focus.text}
            sources={sourcesLeft(focus, removedSources)}
            removed={(removedSources[focus.id] ?? []).length > 0}
            onMatch={() => onMatch(focus.id)}
            onText={(text) => onText(focus.id, text)}
            onRemove={(recordId) => onRemoveSource(focus.id, recordId)}
            onRestore={() => onRestoreSources(focus.id)}
          />
        ) : (
          <Card className="px-5 py-5 text-sm text-muted">왼쪽 문장의 [수정 ›]을 누르면 출처가 여기 열려요.</Card>
        )}
      </div>
    </div>
  )
}

function sourcesLeft(sentence: DraftSentence, removedSources: Record<string, string[]>) {
  const removed = new Set(removedSources[sentence.id] ?? [])
  return sentence.evidenceIds.filter((id) => !removed.has(id))
}

function SourcePanel({
  sentence,
  original,
  sources,
  removed,
  onMatch,
  onText,
  onRemove,
  onRestore,
}: {
  sentence: DraftSentence
  original: string
  sources: string[]
  removed: boolean
  onMatch: () => void
  onText: (text: string) => void
  onRemove: (recordId: string) => void
  onRestore: () => void
}) {
  const [sourceId, setSourceId] = useState(sources[0] ?? null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(sentence.text)

  useEffect(() => {
    if (sourceId && !sources.includes(sourceId)) setSourceId(sources[0] ?? null)
  }, [sourceId, sources])

  const record = sourceId ? BY_ID.get(sourceId) : undefined
  const sheet = record ? SHEET_BY_RECORD[record.id] : undefined
  const lines = record ? recordLines(record) : []

  function save() {
    const text = draft.trim()
    if (!text) return
    onText(text)
    setEditing(false)
  }

  return (
    <section aria-label="출처 확인" className="rounded-card border-[1.5px] border-ink bg-card px-5 py-5 shadow-float">
      <div className="text-[12.5px] font-bold text-muted">고르는 문장</div>
      {editing ? (
        <div className="mt-1">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={3}
            aria-label="문장 고치기"
            className="w-full resize-none rounded-input border border-line bg-soft px-3 py-2.5 text-[14.5px] leading-6 text-ink focus:border-ink focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" onClick={save} disabled={!draft.trim()}>
              고친 문장 저장
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setDraft(sentence.text)
                setEditing(false)
              }}
            >
              취소
            </Button>
            {sentence.text !== original ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDraft(original)
                  onText(original)
                  setEditing(false)
                }}
              >
                처음 문장으로
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="mt-1 rounded-[6px] bg-hl px-2.5 py-2 text-[14.5px] font-bold text-ink">{sentence.text}</p>
      )}

      {record ? (
        <>
          <div className="mt-4 flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">출처 · {record.activity}</h2>
            <RecordChip record={record} />
          </div>
          {sources.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sources.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === sourceId}
                  onClick={() => setSourceId(id)}
                  className={`rounded-full border border-dashed px-2.5 py-px text-[12.5px] ${
                    id === sourceId ? 'border-ink text-ink' : 'border-line-strong text-muted'
                  }`}
                >
                  {BY_ID.get(id)?.activity}
                </button>
              ))}
            </div>
          ) : null}
          {sheet ? <ActivitySheet id={sheet} className="mt-2.5 max-lg:max-w-[420px]" /> : null}
          <p className="mt-2.5 text-[12.5px] text-muted">
            {Number(record.date.slice(5, 7))}월 {Number(record.date.slice(8))}일 ({record.weekday}) · {record.context}
          </p>
          <div className="mt-2 flex flex-col gap-1 text-sm text-ink">
            {lines.map((line) => (
              <div key={line} className={line === sentence.quote ? 'rounded-[6px] bg-hl px-2 py-1' : 'px-2 py-0.5'}>
                {line}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={onMatch} className="px-[18px] py-2">
              문장과 맞음
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setEditing(true)} disabled={editing}>
              문장 고치기
            </Button>
            <Button size="sm" variant="secondary" onClick={() => onRemove(record.id)}>
              이 출처 빼기
            </Button>
          </div>
          <p className="mt-2.5 text-[13px] text-muted">맞음을 누르면 초안 화면으로 돌아가요.</p>
        </>
      ) : (
        <div className="mt-4 rounded-input border border-dashed border-line-strong px-3.5 py-3 text-sm text-muted">
          이 문장의 출처를 뺐어요. 출처가 없는 문장은 학부모에게 보이지 않아요.
          {removed ? (
            <div className="mt-2">
              <Button size="sm" variant="secondary" onClick={onRestore}>
                출처 되돌리기
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}
