import { useEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { AREA_RECORD_ORDER, RECOMMENDED_IDS, RECORDS, RECORD_DAYS, recordLines } from '../data/mock.ts'
import type { AreaId, SelRecord } from '../data/mock.ts'
import { ActivitySheet } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AREA_CHIP, AREA_ORDER, AREA_TINT, AreaHead, CheckRow, SMALL_PRIMARY, SMALL_SECONDARY, StatChip } from './parts.tsx'
import { PICK_SHEET, RECORD_META, recordLabel } from './v04.ts'

const BY_ID = new Map(RECORDS.map((record) => [record.id, record]))

/** 선택 요약: 고른 건수와 영역 포함 여부, 기록 종류별 건수. */
export function selectionSummary(selectedIds: string[]) {
  const picked = RECORDS.filter((record) => selectedIds.includes(record.id))
  const areas = new Set<AreaId>(picked.map((record) => record.area))
  const missing = AREA_ORDER.filter((area) => !areas.has(area))
  const kinds = { 작품: 0, '관찰 메모': 0, 실천: 0 }
  for (const record of picked) {
    const kind = RECORD_META[record.id]?.kind
    if (kind === '관찰 메모') kinds['관찰 메모'] += 1
    else if (kind === '실천 다짐') kinds.실천 += 1
    else kinds.작품 += 1
  }
  return { total: picked.length, areaCount: areas.size, missing, kinds }
}

type Props = {
  selectedIds: string[]
  picks: string[]
  onToggle: (id: string) => void
  onRecommend: () => void
  /** 핵심 기록 바꾸기: from 자리에 to를 넣습니다. */
  onSwap: (from: string, to: string) => void
}

/** 1-1 기록 고르기: 숫자 칩 + 영역별 기록 4칸 + AI가 고른 핵심 기록 5(누르면 원문 서랍). 처음엔 아무것도 고르지 않은 상태. */
export default function RecordSelectStep({ selectedIds, picks, onToggle, onRecommend, onSwap }: Props) {
  const selected = new Set(selectedIds)
  const summary = selectionSummary(selectedIds)
  const [drawerId, setDrawerId] = useState<string | null>(null)
  // 추천한 기록(예전 처음 선택값 + 핵심 기록 카드)이 모두 체크돼 있으면 「추천대로 담았어요」로 눌린 모양.
  const recommended = [...RECOMMENDED_IDS, ...picks].every((id) => selected.has(id))

  return (
    <div className="flex flex-col gap-5">
      <div className="-mt-1 flex flex-wrap gap-2.5">
        <StatChip label="선택한 기록" value={`${summary.total} / ${RECORDS.length}건`} />
        <StatChip
          label="기록 종류"
          value={`작품 ${summary.kinds.작품} · 관찰 메모 ${summary.kinds['관찰 메모']} · 실천 ${summary.kinds.실천}`}
        />
      </div>

      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">영역별 기록</h2>
        <span className="text-[14px] text-muted">
          {RECORDS.length}건 중 {selectedIds.length}건 선택 · 기록 종류와 날짜를 함께 보여요
        </span>
      </div>
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {AREA_ORDER.map((area) => {
          const ids = AREA_RECORD_ORDER[area]
          return (
            <div key={area} className={`rounded-summary px-5 py-5 ${AREA_TINT[area]}`}>
              <AreaHead area={area} size="sm" end={<span className="text-[14.3px] text-muted">{ids.length}건 · {RECORD_DAYS[area].length}일</span>} />
              <div className="mt-4 flex flex-col gap-3">
                {ids.map((id) => {
                  const record = BY_ID.get(id)
                  if (!record) return null
                  const meta = RECORD_META[id]
                  const skipped = recommended && !selected.has(id) && meta?.skipped ? ` · ${meta.skipped}` : ''
                  return (
                    <CheckRow key={id} checked={selected.has(id)} onChange={() => onToggle(id)} sub={`${recordLabel(id)}${skipped}`}>
                      {record.activity}
                    </CheckRow>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <section className="mt-1 rounded-summary border border-line bg-card px-5 py-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">AI가 고른 핵심 기록 {picks.length}</h2>
            <p className="mt-0.5 text-[14.3px] text-muted">
              네 영역이 고루 담기도록 골랐어요. 「추천대로 담기」를 누르면 위 영역별 기록에 추천한 기록이 한 번에 체크돼요.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={recommended}
            className={recommended ? `${SMALL_PRIMARY} gap-1.5` : SMALL_SECONDARY}
            onClick={onRecommend}
          >
            {recommended ? (
              <>
                <Check className="size-4" strokeWidth={3} aria-hidden />
                추천대로 담았어요
              </>
            ) : (
              '추천대로 담기'
            )}
          </button>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {picks.map((id) => {
            const record = BY_ID.get(id)
            const meta = RECORD_META[id]
            if (!record || !meta) return null
            const on = selected.has(id)
            return (
              <li key={id} className="min-w-0">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`${record.activity} 원문 보기${on ? '' : ' (안 담음)'}`}
                  onClick={() => setDrawerId(id)}
                  className="group block w-full rounded-input text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <span className="mb-1.5 block text-[13.3px] text-muted">
                    {meta.kind} · {meta.pickDate ?? meta.date}
                  </span>
                  <span className={`block transition-opacity ${on ? '' : 'opacity-40'}`}>
                    <RecordPicture record={record} className="transition-shadow group-hover:shadow-pick" />
                  </span>
                  <span className="mt-2.5 block text-[15px] leading-snug font-bold text-ink">{record.activity}</span>
                  <span className="mt-1.5 flex items-center gap-1.5">
                    <KindChip record={record} />
                    {on ? null : <span className="text-[13.8px] font-bold text-muted">안 담음</span>}
                  </span>
                  <span className="mt-2 block text-[13.8px] leading-[1.5] text-muted">
                    <b className="font-bold text-ink">고른 까닭</b> {meta.why}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {drawerId ? (
        <RecordDrawer
          key={drawerId}
          recordId={drawerId}
          selected={selected.has(drawerId)}
          picks={picks}
          onClose={() => setDrawerId(null)}
          onToggle={() => onToggle(drawerId)}
          onSwap={(to) => {
            onSwap(drawerId, to)
            setDrawerId(to)
          }}
        />
      ) : null}
    </div>
  )
}

/** 기록 종류 칩: 관찰 메모는 점선 메모 칩, 나머지는 영역 칩. */
function KindChip({ record }: { record: SelRecord }) {
  const pill = 'inline-flex items-center rounded-full px-3 py-0.5 text-[13.8px] leading-5 font-bold whitespace-nowrap text-ink'
  if (RECORD_META[record.id]?.kind === '관찰 메모') {
    return <span className={`${pill} border border-dashed border-memo-line bg-memo`}>관찰 메모</span>
  }
  return <span className={`${pill} ${AREA_CHIP[record.area]}`}>{AREA_NAME[record.area]}</span>
}

/** 활동지 그림. 그림이 없는 관찰 메모는 메모지 모양 글 카드. */
export function RecordPicture({ record, className = '' }: { record: SelRecord; className?: string }) {
  const sheet = PICK_SHEET[record.id]
  if (sheet) return <ActivitySheet id={sheet} className={className} />
  return (
    <span
      role="img"
      aria-label={`${record.activity} 관찰 메모`}
      className={`block aspect-[240/150] overflow-hidden rounded-[10px] border border-line bg-memo px-3 py-2.5 text-[11px] leading-[1.6] text-memo-ink ${className}`}
    >
      <b className="block text-[11.5px] text-ink">교사 관찰 메모 · {record.activity}</b>
      {recordLines(record)
        .slice(0, 3)
        .map((line) => (
          <span key={line} className="mt-0.5 block truncate">
            · {line}
          </span>
        ))}
    </span>
  )
}

/** 핵심 기록 원문 서랍 (오른쪽에서 열림): 활동지 · 원문 · 고른 까닭 · 빼기 / 다른 기록으로 바꾸기. */
function RecordDrawer({
  recordId,
  selected,
  picks,
  onClose,
  onToggle,
  onSwap,
}: {
  recordId: string
  selected: boolean
  picks: string[]
  onClose: () => void
  onToggle: () => void
  onSwap: (to: string) => void
}) {
  const record = BY_ID.get(recordId)
  const meta = RECORD_META[recordId]
  const [swapOpen, setSwapOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    closeRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  if (!record || !meta) return null
  const memo = meta.kind === '관찰 메모'
  const candidates = AREA_RECORD_ORDER[record.area].filter((id) => !picks.includes(id))

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="서랍 닫기" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink/25" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${record.activity} 원문`}
        className="sheet-up absolute inset-y-0 right-0 flex w-[min(440px,100vw)] flex-col overflow-y-auto bg-card px-6 py-6 shadow-float"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13.8px] font-bold text-muted">{recordLabel(recordId)}</div>
            <h2 className="mt-0.5 text-[20px] leading-snug font-extrabold tracking-[-0.02em] text-ink">{record.activity}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <RecordPicture record={record} className="mt-4" />

        <div className="mt-4 rounded-input bg-butter-t px-4 py-3 text-[14.3px] leading-[1.6] text-ink">
          <b className="font-bold">고른 까닭</b> {meta.why}
        </div>

        <h3 className="mt-5 text-[15px] font-extrabold text-ink">{memo ? '관찰 메모 원문 · 교사만 봐요' : '기록 원문'}</h3>
        <p className="mt-1 text-[13.8px] text-muted">{record.context}</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-[14.3px] leading-[1.6] text-ink">
          {recordLines(record).map((line) => (
            <li key={line} className="rounded-[8px] bg-soft px-3 py-1.5">
              {line}
            </li>
          ))}
        </ul>
        {record.childWords ? (
          <p className="mt-2 text-[14.3px] text-ink">
            <span className="text-muted">아이가 쓴 말 </span>{record.childWords.includes(`"`) ? record.childWords : `“${record.childWords}”`}
          </p>
        ) : null}
        {memo ? <p className="mt-2 text-[13.8px] text-muted">학부모에게는 원문이 아니라 고른 줄만 보여요.</p> : null}

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className={selected ? SMALL_SECONDARY : SMALL_PRIMARY} onClick={onToggle}>
            {selected ? '빼기' : '담기'}
          </button>
          <button
            type="button"
            className={SMALL_SECONDARY}
            aria-expanded={swapOpen}
            disabled={candidates.length === 0}
            onClick={() => setSwapOpen((open) => !open)}
          >
            다른 기록으로 바꾸기
          </button>
        </div>
        {!selected ? <p className="mt-2 text-[13.8px] text-muted">이 기록은 아직 리포트에 담지 않았어요.</p> : null}

        {swapOpen ? (
          <div className="mt-4 rounded-input border border-line p-3">
            <div className="text-[13.8px] font-bold text-muted">같은 영역({AREA_NAME[record.area]})의 다른 기록</div>
            <ul className="mt-2 flex flex-col gap-2">
              {candidates.map((id) => {
                const other = BY_ID.get(id)
                if (!other) return null
                return (
                  <li key={id} className="flex items-center gap-3 rounded-[10px] bg-soft px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[14.3px] font-bold text-ink">{other.activity}</div>
                      <div className="text-[13.3px] text-muted">{recordLabel(id)}</div>
                    </div>
                    <button type="button" className={SMALL_SECONDARY} onClick={() => onSwap(id)}>
                      이걸로 바꾸기
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </aside>
    </div>
  )
}
