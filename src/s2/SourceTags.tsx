// 교사 화면 출처 태그 (S1 teacher/SourceTags와 같은 모양·동작: 올리면 미리보기, 누르면 고정).
// S1 부품은 누름·올림을 S1 기록(sourceLog)에 남기므로, S2 기록이 섞이지 않게 S2용으로 따로 둡니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { RECORDS } from '../data/mock.ts'
import type { SelRecord } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import { logS2 } from '../lib/logS2.ts'
import { AREA_CLASS } from '../teacher/areas.ts'

type Preview = { key: string; recordId: string; pinned: boolean; anchor: HTMLElement }

type Ui = {
  preview: Preview | null
  open: (next: Preview) => void
  scheduleClose: () => void
  cancelClose: () => void
  close: () => void
}

const Ctx = createContext<Ui | null>(null)

export function S2SourceProvider({ children }: { children: ReactNode }) {
  const [preview, setPreview] = useState<Preview | null>(null)
  const timer = useRef<number | null>(null)

  const cancelClose = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }, [])
  const close = useCallback(() => {
    cancelClose()
    setPreview(null)
  }, [cancelClose])
  const scheduleClose = useCallback(() => {
    cancelClose()
    timer.current = window.setTimeout(() => {
      setPreview((current) => (current?.pinned ? current : null))
    }, 200)
  }, [cancelClose])
  const open = useCallback(
    (next: Preview) => {
      cancelClose()
      setPreview((current) => (current?.pinned && !next.pinned ? current : next))
    },
    [cancelClose],
  )
  useEffect(() => cancelClose, [cancelClose])

  const value = useMemo(
    () => ({ preview, open, scheduleClose, cancelClose, close }),
    [preview, open, scheduleClose, cancelClose, close],
  )
  return (
    <Ctx.Provider value={value}>
      {children}
      <SourcePopup />
    </Ctx.Provider>
  )
}

/** "출처" + 기록 태그 줄. highlightIds에 든 태그는 강조선이 붙습니다. */
export function SourceTags({
  scope,
  recordIds,
  highlightIds,
  label = '출처',
}: {
  scope: string
  recordIds: string[]
  highlightIds?: string[]
  label?: string
}) {
  const records = recordIds
    .map((id) => RECORDS.find((record) => record.id === id))
    .filter((record): record is SelRecord => Boolean(record))
  if (records.length === 0) return null
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="text-[13px] text-muted">{label}</span>
      {records.map((record) => (
        <SourceTag
          key={record.id}
          scope={scope}
          record={record}
          hot={Boolean(highlightIds?.includes(record.id))}
        />
      ))}
    </div>
  )
}

function SourceTag({ scope, record, hot }: { scope: string; record: SelRecord; hot: boolean }) {
  const ui = useContext(Ctx)
  const ref = useRef<HTMLButtonElement>(null)
  const dwell = useRef<number | null>(null)
  const key = `${scope}:${record.id}`

  function clearDwell() {
    if (dwell.current !== null) {
      window.clearTimeout(dwell.current)
      dwell.current = null
    }
  }
  useEffect(() => clearDwell, [])

  function show(pinned: boolean) {
    if (!ui || !ref.current) return
    ui.open({ key, recordId: record.id, pinned, anchor: ref.current })
  }

  if (!ui) return null
  return (
    <button
      ref={ref}
      type="button"
      data-s2-source-tag=""
      aria-expanded={ui.preview?.key === key}
      onMouseEnter={() => {
        show(false)
        clearDwell()
        dwell.current = window.setTimeout(() => logS2.tagHover(), 500)
      }}
      onMouseLeave={() => {
        clearDwell()
        ui.scheduleClose()
      }}
      onFocus={() => show(false)}
      onBlur={() => ui.scheduleClose()}
      onClick={(event) => {
        event.stopPropagation()
        logS2.tagClick()
        show(true)
      }}
      className={`inline-flex items-center gap-1 rounded-full border border-solid border-line bg-card px-2 py-0.5 text-[13px] text-muted ${
        hot ? 'outline outline-2 outline-offset-1 outline-accent' : ''
      }`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${AREA_CLASS[record.area].bar}`} />
      <span className="whitespace-nowrap">
        {shortDate(record.date)} {record.activity}
      </span>
    </button>
  )
}

function SourcePopup() {
  const ui = useContext(Ctx)
  const popupRef = useRef<HTMLDivElement>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!ui?.preview) return
    const refresh = () => setTick((value) => value + 1)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') ui.close()
    }
    const onPointer = (event: PointerEvent) => {
      if (!ui.preview?.pinned) return
      const target = event.target
      if (!(target instanceof Node)) return
      if (popupRef.current?.contains(target)) return
      if (target instanceof Element && target.closest('[data-s2-source-tag]')) return
      ui.close()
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

  if (!ui?.preview || !ui.preview.anchor.isConnected) return null
  const record = RECORDS.find((item) => item.id === ui.preview?.recordId)
  if (!record) return null
  const place = popupPlace(ui.preview.anchor.getBoundingClientRect())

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
          onClick={ui.close}
          className="mt-3 rounded-full px-3 py-1 text-base font-semibold text-muted hover:bg-soft"
        >
          닫기
        </button>
      ) : null}
    </div>,
    document.body,
  )
}

function popupPlace(rect: DOMRect) {
  const width = Math.min(320, window.innerWidth - 24)
  const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12)
  if (rect.top > 260) return { left, top: rect.top - 8, transform: 'translateY(-100%)' }
  return { left, top: rect.bottom + 8, transform: 'none' }
}

export function shortDate(iso: string) {
  const [, month, day] = iso.split('-')
  return `${Number(month)}/${Number(day)}`
}
