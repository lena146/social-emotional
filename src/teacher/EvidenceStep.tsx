import { useEffect, useState } from 'react'
import { RECORDS, RECORD_DAYS, recordLines } from '../data/mock.ts'
import type { AreaId, DraftSentence } from '../data/mock.ts'
import { ActivitySheet, AREA_CHARACTER, Character } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { areaOf } from './DraftStep.tsx'
import {
  AREA_DOT,
  AREA_ORDER,
  AreaHead,
  CheckIcon,
  SentenceRow,
  SMALL_PRIMARY,
  SMALL_SECONDARY,
  SourceChips,
  StatChip,
  StatusBadge,
} from './parts.tsx'
import { RecordPicture } from './RecordSelectStep.tsx'
import { AREA_V4, ORIGIN_LINES, recordLabel, SOURCE_SUGGEST, type OriginLine } from './v04.ts'

const BY_ID = new Map(RECORDS.map((record) => [record.id, record]))

/** 기록별 가리기 상태 (교사 화면 안에서만 씀): 이름을 「친구」로 바꿨는지, 직접 가린 줄 번호. */
export type Mask = { names: boolean; hidden: number[] }
export const NO_MASK: Mask = { names: false, hidden: [] }

/** 이 기록에 아직 가리지 않은 다른 아이 정보가 몇 개 남았는지. */
export function exposedCount(recordId: string, mask: Mask | undefined) {
  const lines = ORIGIN_LINES[recordId] ?? []
  const m = mask ?? NO_MASK
  return lines.filter((line, index) => {
    if (m.hidden.includes(index)) return false
    if (line.kind === 'name') return !m.names
    return line.kind === 'home'
  }).length
}

type Props = {
  sentences: DraftSentence[]
  selectedIds: string[]
  originalText: Record<string, string>
  appliedIds: string[]
  sourcesOf: (sentenceId: string) => string[]
  addedSources: Record<string, string[]>
  focusId: string | null
  masks: Record<string, Mask>
  exprLeft: number
  onFocus: (id: string) => void
  onApply: (id: string) => void
  onText: (id: string, text: string) => void
  onRemoveSource: (id: string, recordId: string) => void
  onRestoreSources: (id: string) => void
  onAddSource: (id: string, recordId: string) => void
  /** 이름 모두 「친구」로 (되돌리기 5초는 화면 쪽에서) */
  onMaskNames: (recordId: string) => void
  onToggleLine: (recordId: string, index: number) => void
  /** 가린 대로 저장: 이 문장을 확인함으로 두고 다음 「확인 전」 문장으로 */
  onSave: (id: string) => void
}

/** 1-3 출처 확인·수정: 왼쪽 영역(지금 보는 영역만 펼침) + 오른쪽 출처 패널(가리기 · 출처 더하기). */
export default function EvidenceStep(props: Props) {
  const { sentences, selectedIds, appliedIds, sourcesOf, focusId, exprLeft, onFocus, onApply } = props
  const applied = new Set(appliedIds)
  const summary = sentences.find((sentence) => sentence.section === 'summary')
  const areaSentences = sentences.filter((sentence) => areaOf(sentence))
  const areas = AREA_ORDER.filter((area) => areaSentences.some((sentence) => areaOf(sentence) === area))
  const focus = areaSentences.find((sentence) => sentence.id === focusId) ?? null
  const focusArea = focus ? areaOf(focus) : null
  const doneOf = (area: AreaId) => areaSentences.filter((s) => areaOf(s) === area).every((s) => applied.has(s.id))
  const doneSentences = areaSentences.filter((sentence) => applied.has(sentence.id)).length

  return (
    <div className="flex flex-col gap-5">
      <div className="-mt-1 flex flex-wrap gap-2.5">
        <StatChip label="확인한 문장" value={`${doneSentences} / ${areaSentences.length}`} />
        <StatChip label="확인한 영역" value={`${areas.filter(doneOf).length} / ${areas.length}`} />
        {exprLeft > 0 ? (
          <StatChip label="표현 점검" value={`${exprLeft}건 남음`} tone="warn" />
        ) : (
          <StatChip label="표현 점검" value="끝" tone="ok" />
        )}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex min-w-0 flex-col gap-3 max-lg:order-2">
          {summary ? (
            <section aria-label="한 달 요약" className="rounded-summary bg-lav-t px-[18px] py-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13.8px] font-bold text-muted">한 달 요약</span>
                <StatusBadge state="done" />
              </div>
              <p className="mt-1 text-[16.5px] leading-snug font-extrabold text-ink">{summary.text}</p>
            </section>
          ) : null}
          {areas.map((area) => {
            const list = areaSentences.filter((sentence) => areaOf(sentence) === area)
            const done = doneOf(area)
            if (area !== focusArea) {
              const target = list.find((sentence) => !applied.has(sentence.id)) ?? list[0]
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => target && onFocus(target.id)}
                  className="flex items-center justify-between gap-3 rounded-summary border border-line bg-card px-4 py-2.5 text-left hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex items-center gap-2">
                    <Character name={AREA_CHARACTER[area]} size="xs" decorative className="h-[30px]!" />
                    <b className="text-[15px] font-bold text-ink">{AREA_NAME[area]}</b>
                  </span>
                  <StatusBadge state={done ? 'done' : 'todo'} />
                </button>
              )
            }
            const count = RECORDS.filter((record) => record.area === area && selectedIds.includes(record.id)).length
            return (
              <section key={area} aria-label={AREA_NAME[area]} className="rounded-summary border border-line bg-card px-5 py-5">
                <AreaHead area={area} meta={`${count}건 · ${RECORD_DAYS[area].length}일`} end={<StatusBadge state={done ? 'done' : 'doing'} />} />
                <div className="mt-3 flex items-center gap-3.5">
                  <ActivitySheet id={AREA_V4[area].sheet} className="w-[120px] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[13.8px] font-bold text-muted">이 영역 한 줄 · AI 초안</div>
                    <p className="mt-0.5 text-[15.5px] leading-[1.4] font-extrabold text-ink">{AREA_V4[area].one}</p>
                  </div>
                </div>
                <div className="mt-3.5 flex flex-col gap-2">
                  {list.map((sentence) => {
                    const sources = sourcesOf(sentence.id)
                    if (sentence.id === focus?.id) {
                      return (
                        <div
                          key={sentence.id}
                          aria-current="true"
                          className="rounded-input border-[1.5px] border-ink bg-lav-t px-4 py-3 text-[14px] leading-[1.6] text-ink"
                        >
                          <p>{sentence.text}</p>
                          <div className="flex flex-wrap items-end justify-between gap-2">
                            {sources.length > 0 ? <SourceChips sentenceId={sentence.id} recordIds={sources} /> : <span />}
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-card px-2.5 py-px text-[13.8px] leading-5 text-muted">
                              <span aria-hidden className={`size-2 rounded-full ${AREA_DOT[area]}`} />
                              {sources.length === 0 ? '출처 없음' : '출처 보는 중 ›'}
                            </span>
                          </div>
                        </div>
                      )
                    }
                    if (sources.length === 0) {
                      return (
                        <div key={sentence.id} className="flex items-center gap-3 rounded-input border border-dashed border-line-strong px-4 py-3 text-[14px] text-muted">
                          <span className="min-w-0 flex-1 line-through">{sentence.text}</span>
                          <button type="button" className={SMALL_SECONDARY} onClick={() => onFocus(sentence.id)}>
                            출처 보기 ›
                          </button>
                        </div>
                      )
                    }
                    return (
                      <SentenceRow
                        key={sentence.id}
                        sentenceId={sentence.id}
                        text={sentence.text}
                        recordIds={sources}
                        applied={applied.has(sentence.id)}
                        onApply={() => onApply(sentence.id)}
                        onEdit={() => onFocus(sentence.id)}
                        onOpenSource={onFocus}
                      />
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>

        <div className="min-w-0 max-lg:order-1 lg:sticky lg:top-6">
          {focus ? (
            <SourcePanel key={focus.id} sentence={focus} {...props} />
          ) : (
            <div className="rounded-summary border border-line px-5 py-5 text-[14.3px] text-muted">왼쪽 문장의 [수정 ›]을 누르면 출처가 여기 열려요.</div>
          )}
        </div>
      </div>
    </div>
  )
}

function SourcePanel({
  sentence,
  originalText,
  sourcesOf,
  addedSources,
  masks,
  onText,
  onRemoveSource,
  onRestoreSources,
  onAddSource,
  onMaskNames,
  onToggleLine,
  onSave,
}: Props & { sentence: DraftSentence }) {
  const sources = sourcesOf(sentence.id)
  const [sourceId, setSourceId] = useState(sources[0] ?? null)
  const [editing, setEditing] = useState(false)
  const [manual, setManual] = useState(false)
  const [draft, setDraft] = useState(sentence.text)
  const original = originalText[sentence.id] ?? sentence.text

  useEffect(() => {
    if (!sourceId || !sources.includes(sourceId)) setSourceId(sources[0] ?? null)
  }, [sourceId, sources])

  const record = sourceId ? BY_ID.get(sourceId) : undefined
  const suggest = SOURCE_SUGGEST[sentence.id]
  const added = suggest ? (addedSources[sentence.id] ?? []).includes(suggest.recordId) : false
  const suggestRecord = suggest ? BY_ID.get(suggest.recordId) : undefined
  const suggestShown = suggest && suggestRecord && (added || !sentence.evidenceIds.includes(suggest.recordId))

  function saveText() {
    const text = draft.trim()
    if (!text) return
    onText(sentence.id, text)
    setEditing(false)
  }

  return (
    <section aria-label="출처 확인" className="rounded-summary border-[1.5px] border-ink bg-card px-5 py-5 shadow-float">
      <div className="text-[13.8px] font-bold text-muted">고르는 문장</div>
      {editing ? (
        <div className="mt-1.5">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={3}
            aria-label="문장 고치기"
            className="block w-full resize-none rounded-input border border-line-strong bg-white px-3 py-2.5 text-[14.5px] leading-6 text-ink focus:border-ink focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={SMALL_PRIMARY} onClick={saveText} disabled={!draft.trim()}>
              고친 문장 저장
            </button>
            <button
              type="button"
              className={SMALL_SECONDARY}
              onClick={() => {
                setDraft(sentence.text)
                setEditing(false)
              }}
            >
              취소
            </button>
            {sentence.text !== original ? (
              <button
                type="button"
                className={SMALL_SECONDARY}
                onClick={() => {
                  setDraft(original)
                  onText(sentence.id, original)
                  setEditing(false)
                }}
              >
                처음 문장으로
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="mt-1.5 rounded-[6px] bg-hl px-2.5 py-2 text-[14.5px] leading-[1.6] font-bold text-ink">{sentence.text}</p>
      )}

      {record ? (
        <>
          <div className="mt-4 flex items-center justify-between gap-3">
            <h2 className="min-w-0 text-[17px] font-extrabold tracking-[-0.02em] text-ink">출처 · {record.activity}</h2>
            <span className="shrink-0 rounded-full bg-soft px-3 py-[3px] text-[13.8px] font-bold whitespace-nowrap text-ink">{recordLabel(record.id)}</span>
          </div>
          {sources.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="출처 고르기">
              {sources.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === sourceId}
                  onClick={() => setSourceId(id)}
                  className={`rounded-full border px-2.5 py-px text-[13.8px] ${
                    id === sourceId ? 'border-ink bg-ink font-bold text-white' : 'border-dashed border-line-strong text-muted hover:text-ink'
                  }`}
                >
                  {BY_ID.get(id)?.activity}
                </button>
              ))}
            </div>
          ) : null}
          <RecordPicture record={record} className="mt-3 w-[260px] max-w-full" />
          <OriginTable
            recordId={record.id}
            quote={sentence.quote}
            mask={masks[record.id] ?? { names: false, hidden: [] }}
            manual={manual}
            onManual={() => setManual((value) => !value)}
            onMaskNames={() => onMaskNames(record.id)}
            onToggleLine={(index) => onToggleLine(record.id, index)}
          />
        </>
      ) : (
        <div className="mt-4 rounded-input border border-dashed border-line-strong px-3.5 py-3 text-[14.3px] text-muted">
          이 문장의 출처를 뺐어요. 출처가 없는 문장은 학부모에게 보이지 않아요.
          <div className="mt-2">
            <button type="button" className={SMALL_SECONDARY} onClick={() => onRestoreSources(sentence.id)}>
              출처 되돌리기
            </button>
          </div>
        </div>
      )}

      {suggestShown && suggest && suggestRecord ? (
        <div className="mt-4 border-t border-line pt-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-extrabold text-ink">출처 더하기</h3>
            <span className="text-[13.8px] text-muted">같은 모습이 보인 기록</span>
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-input border border-dashed border-line-strong py-2 pr-2 pl-3">
            <span className="min-w-0 flex-1 text-[13.8px] leading-[1.5] text-ink">
              {suggest.line} <span className="text-[13.3px] whitespace-nowrap text-muted">{recordLabel(suggest.recordId)}</span>
            </span>
            {added ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mint-t px-3 py-[7px] text-[14.3px] leading-5 font-bold text-[#1F6B4C]">
                <CheckIcon />
                더했어요
              </span>
            ) : (
              <button type="button" className={SMALL_SECONDARY} onClick={() => onAddSource(sentence.id, suggest.recordId)}>
                + 출처로 더하기
              </button>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-1.5">
        <button type="button" className={`${SMALL_PRIMARY} px-[18px] py-2`} onClick={() => onSave(sentence.id)} disabled={sources.length === 0}>
          가린 대로 저장
        </button>
        <button type="button" className={SMALL_SECONDARY} onClick={() => setEditing(true)} disabled={editing}>
          문장 고치기
        </button>
        {record ? (
          <button type="button" className={SMALL_SECONDARY} onClick={() => onRemoveSource(sentence.id, record.id)}>
            이 출처 빼기
          </button>
        ) : null}
      </div>
    </section>
  )
}

const TAG: Record<OriginLine['kind'], { label: string; cls: string }> = {
  name: { label: '다른 아이 이름', cls: 'bg-[#FDE2E2] text-[#B42318]' },
  home: { label: '가정 이야기', cls: 'bg-[#FFF1C2] text-[#8A5A00]' },
  ok: { label: '그대로', cls: 'bg-mint-t text-[#1F6B4C]' },
}

/** 기록 원문(교사만 봄) → 학부모에게 보이는 글. 다른 아이 이름·가정 이야기를 가립니다. */
function OriginTable({
  recordId,
  quote,
  mask,
  manual,
  onManual,
  onMaskNames,
  onToggleLine,
}: {
  recordId: string
  quote?: string
  mask: Mask
  manual: boolean
  onManual: () => void
  onMaskNames: () => void
  onToggleLine: (index: number) => void
}) {
  const record = BY_ID.get(recordId)
  const custom = ORIGIN_LINES[recordId]
  const lines: OriginLine[] = custom ?? (record ? recordLines(record).map((text) => ({ kind: 'ok' as const, text })) : [])
  const names = lines.filter((line) => line.kind === 'name').length
  const homes = lines.filter((line) => line.kind === 'home').length
  const exposed = exposedCount(recordId, mask)

  return (
    <>
      {custom ? (
        <div
          className={`mt-4 rounded-[14px] border-[1.5px] px-3.5 py-3 ${
            exposed > 0 ? 'border-[#F2C14E] bg-[#FFFCF0]' : 'border-confirm bg-mint-t'
          }`}
          role="status"
        >
          <b className="text-[14px] font-bold text-ink">
            {exposed > 0 ? '이 기록에 다른 아이 정보가 함께 있어요' : '다른 아이 정보를 모두 가렸어요'}
          </b>
          <p className="mt-0.5 text-[13.8px] text-muted">
            {exposed > 0
              ? `${[names ? `친구 이름 ${names}개` : '', homes ? `가정 이야기 ${homes}줄` : ''].filter(Boolean).join(' · ')}가 들어 있어요 · 학부모에게 보내기 전에 가려 주세요.`
              : '학부모에게는 오른쪽 글로 보여요.'}
          </p>
        </div>
      ) : null}

      <div className="mt-3">
        <div className="grid grid-cols-[1fr_22px_1fr] gap-x-2 border-b border-line pb-1 text-[13.8px] font-bold text-muted">
          <span>기록 원문 · 교사만 봐요</span>
          <span />
          <span>학부모에게 보이는 글</span>
        </div>
        {lines.map((line, index) => {
          const hidden = mask.hidden.includes(index)
          const masked = line.kind === 'name' && mask.names
          const isQuote = !custom && quote === line.text
          const left =
            line.kind === 'name' ? (
              <>
                <span className="text-[#B42318]">{line.name}</span>: {line.text}
              </>
            ) : (
              line.text
            )
          let right
          if (hidden) right = <span className="text-[14.3px] text-muted">학부모 화면에서 뺌</span>
          else if (line.kind === 'name')
            right = masked ? (
              <>친구: {line.text}</>
            ) : (
              <>
                <span className="rounded-[4px] bg-[#FDE2E2] px-1 text-[#B42318]">{line.name}</span>: {line.text}
              </>
            )
          else if (line.kind === 'home') right = <span className="rounded-[4px] bg-hl px-1">{line.text}</span>
          else right = line.text
          return (
            <div key={`${index}-${line.text}`} className="grid grid-cols-[1fr_22px_1fr] items-center gap-x-2 border-b border-line py-2.5 last:border-b-0">
              <div className="min-w-0">
                {custom ? (
                  <span className={`inline-flex rounded-full px-2 py-px text-[11px] leading-4 font-semibold ${TAG[line.kind].cls}`}>
                    {TAG[line.kind].label}
                  </span>
                ) : null}
                <div
                  className={`text-[13.5px] leading-[1.55] ${hidden ? 'text-[#B42318] line-through' : 'text-ink'} ${
                    isQuote ? 'mt-0 rounded-[6px] bg-hl px-1.5 py-0.5' : custom ? 'mt-1' : ''
                  }`}
                >
                  {left}
                </div>
              </div>
              <span aria-hidden className="text-center text-[15px] text-muted">
                →
              </span>
              <div className="flex min-w-0 items-center justify-between gap-2 text-[13.5px] leading-[1.55] text-ink">
                <span className="min-w-0">{right}</span>
                {manual ? (
                  <button
                    type="button"
                    onClick={() => onToggleLine(index)}
                    aria-pressed={hidden}
                    className="shrink-0 rounded-full border border-line-strong px-2.5 py-0.5 text-[13.3px] font-bold whitespace-nowrap text-ink hover:bg-soft"
                  >
                    {hidden ? '보이기' : '가리기'}
                  </button>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {names > 0 ? (
          <button type="button" className={SMALL_SECONDARY} onClick={onMaskNames} disabled={mask.names}>
            이름 모두 「친구」로
          </button>
        ) : null}
        <button type="button" className={manual ? SMALL_PRIMARY : SMALL_SECONDARY} aria-pressed={manual} onClick={onManual}>
          {manual ? '다 가렸어요' : '직접 가리기'}
        </button>
      </div>
    </>
  )
}
