import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { RECORDS } from '../data/mock.ts'
import type { AreaId, SelRecord } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import { recordSourceClick, recordSourceCompare, recordSourceHover } from '../lib/sourceLog.ts'
import { AREA_CLASS } from './areas.ts'
import { SourceUiContext } from './sourceUi.tsx'

export function SentenceSources({
  sentenceId,
  evidenceIds,
  className,
  children,
}: {
  sentenceId: string
  evidenceIds: string[]
  className?: string
  children: ReactNode
}) {
  const [hot, setHot] = useState(false)
  return (
    <div className={className} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)}>
      {children}
      <SourceTags sentenceId={sentenceId} evidenceIds={evidenceIds} hot={hot} />
    </div>
  )
}

function SourceTags({
  sentenceId,
  evidenceIds,
  hot,
}: {
  sentenceId: string
  evidenceIds: string[]
  hot: boolean
}) {
  const ui = useContext(SourceUiContext)
  const [expanded, setExpanded] = useState(false)
  if (!ui) return null

  const records = evidenceIds
    .map((id) => RECORDS.find((record) => record.id === id))
    .filter((record): record is SelRecord => Boolean(record))
  const visible = expanded ? records : records.slice(0, 2)
  const hidden = records.length - visible.length

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="text-[13px] text-muted">출처</span>
      {visible.map((record) => (
        <SourceTag
          key={record.id}
          sentenceId={sentenceId}
          record={record}
          area={ui.areaById[record.id] ?? record.area}
          selected={ui.selectedIds.includes(record.id)}
          hot={hot}
        />
      ))}
      {hidden > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="rounded-full border border-line bg-card px-2 py-0.5 text-[13px] text-muted"
        >
          +{hidden}
        </button>
      ) : null}
    </div>
  )
}

function SourceTag({
  sentenceId,
  record,
  area,
  selected,
  hot,
}: {
  sentenceId: string
  record: SelRecord
  area: AreaId
  selected: boolean
  hot: boolean
}) {
  const ui = useContext(SourceUiContext)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dwellRef = useRef<number | null>(null)

  function clearDwell() {
    if (dwellRef.current !== null) {
      window.clearTimeout(dwellRef.current)
      dwellRef.current = null
    }
  }

  function show(pinned: boolean) {
    const anchor = buttonRef.current
    if (!anchor || !ui) return
    ui.openPreview({ sentenceId, recordId: record.id, pinned, anchor })
  }

  if (!ui) return null

  return (
    <button
      ref={buttonRef}
      type="button"
      data-source-tag=""
      aria-expanded={ui.preview?.recordId === record.id && ui.preview.sentenceId === sentenceId}
      onMouseEnter={() => {
        show(false)
        clearDwell()
        dwellRef.current = window.setTimeout(() => recordSourceHover(sentenceId), 500)
      }}
      onMouseLeave={() => {
        clearDwell()
        ui.scheduleClose()
      }}
      onFocus={() => show(false)}
      onBlur={() => ui.scheduleClose()}
      onClick={(event) => {
        event.stopPropagation()
        recordSourceClick(sentenceId)
        show(true)
      }}
      className={`inline-flex items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[13px] text-muted ${
        selected ? 'border border-solid border-line' : 'border border-dashed border-muted'
      } ${hot ? 'outline outline-2 outline-offset-1 outline-accent' : ''}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${AREA_CLASS[area].bar}`} />
      <span className="whitespace-nowrap">
        {shortDate(record.date)} {record.activity}
      </span>
    </button>
  )
}

export function SourcePreview() {
  const ui = useContext(SourceUiContext)
  const popupRef = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!ui?.preview) return
    function refresh() {
      setTick((value) => value + 1)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') ui?.closePreview()
    }
    function onPointer(event: PointerEvent) {
      if (!ui?.preview?.pinned) return
      const target = event.target
      if (!(target instanceof Node)) return
      if (popupRef.current?.contains(target)) return
      if (target instanceof Element && target.closest('[data-source-tag]')) return
      ui.closePreview()
    }
    window.addEventListener('scroll', refresh, true)
    window.addEventListener('resize', refresh)
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('scroll', refresh, true)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [ui])

  if (!ui?.preview) return null
  const record = RECORDS.find((item) => item.id === ui.preview?.recordId)
  if (!record) return null
  const selected = ui.selectedIds.includes(record.id)
  const rect = ui.preview.anchor.getBoundingClientRect()
  const place = popupPlace(rect)
  void tick

  return createPortal(
    <div
      ref={popupRef}
      role={ui.preview.pinned ? 'dialog' : 'tooltip'}
      aria-label="출처 미리보기"
      onMouseEnter={ui.cancelClose}
      onMouseLeave={() => {
        if (!ui.preview?.pinned) ui.scheduleClose()
      }}
      className="fixed z-50 w-[min(320px,calc(100vw-24px))] rounded-[18px] border border-line bg-card p-4"
      style={{ left: place.left, top: place.top, transform: place.transform }}
    >
      {selected ? null : (
        <p className="mb-2 text-[13px] font-semibold text-muted">이 기록은 선택되지 않았습니다</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-soft px-2.5 py-0.5 text-sm text-muted">{record.type}</span>
        <span className="text-base font-semibold">{formatRecordDate(record.date, record.weekday)}</span>
      </div>
      <p className="mt-3 text-base leading-7">
        <span className="font-semibold">상황 </span>
        {record.context}
      </p>
      <p className="mt-2 text-base leading-7">{record.content}</p>
      {record.childWords ? (
        <p className="mt-3 rounded-[18px] rounded-bl-[4px] bg-point px-3 py-2 text-base leading-7 text-point-ink">
          “{record.childWords}”
        </p>
      ) : null}
      {ui.preview.pinned ? (
        <button
          type="button"
          onClick={() => {
            const recordId = ui.preview?.recordId
            if (!recordId) return
            recordSourceCompare()
            ui.compare(recordId)
            ui.closePreview()
          }}
          className="mt-3 rounded-full bg-action px-4 py-2 text-base font-bold text-on-action"
        >
          원문 대조하기
        </button>
      ) : null}
    </div>,
    document.body,
  )
}

function popupPlace(rect: DOMRect) {
  const width = Math.min(320, window.innerWidth - 24)
  const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12)
  if (rect.top > 180) return { left, top: rect.top - 8, transform: 'translateY(-100%)' }
  return { left, top: rect.bottom + 8, transform: 'none' }
}

function shortDate(iso: string) {
  const [, month, day] = iso.split('-')
  return `${Number(month)}/${Number(day)}`
}
