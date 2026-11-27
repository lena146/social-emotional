import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { AREAS, RECORDS, countByArea } from '../data/mock.ts'
import type { AreaId, RecordType, SelRecord } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import { AREA_CLASS } from './areas.ts'

const RECORD_TYPES: RecordType[] = ['활동 결과물', '관찰 메모', '개별 자료']

type Props = {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  confirmedIds: string[]
  typeFilter: 'all' | RecordType
  areaFilter: 'all' | AreaId
  onTypeFilter: (value: 'all' | RecordType) => void
  onAreaFilter: (value: 'all' | AreaId) => void
  onToggle: (id: string) => void
  /** 영역을 고르면 교사가 확인한 것으로 봅니다(제안 그대로 골라도 확인). */
  onArea: (id: string, area: AreaId) => void
  onConfirmAll: () => void
}

export default function RecordSelectStep({
  selectedIds,
  areaById,
  confirmedIds,
  typeFilter,
  areaFilter,
  onTypeFilter,
  onAreaFilter,
  onToggle,
  onArea,
  onConfirmAll,
}: Props) {
  const selected = new Set(selectedIds)
  const confirmed = new Set(confirmedIds)
  const assigned = RECORDS.map((record) => ({ ...record, area: areaById[record.id] ?? record.area }))
  const totalCounts = countByArea(assigned)
  const unconfirmed = assigned.filter((record) => selected.has(record.id) && !confirmed.has(record.id)).length

  const visible = assigned.filter((record) => {
    if (typeFilter !== 'all' && record.type !== typeFilter) return false
    if (areaFilter !== 'all' && record.area !== areaFilter) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="영역으로 보기">
          <FilterButton active={areaFilter === 'all'} onClick={() => onAreaFilter('all')}>
            전체 {RECORDS.length}
          </FilterButton>
          {AREAS.map((area) => (
            <FilterButton key={area.id} active={areaFilter === area.id} onClick={() => onAreaFilter(area.id)}>
              {area.label} {totalCounts[area.id]}
            </FilterButton>
          ))}
        </div>
        <label className="flex items-center gap-2 text-base text-muted">
          종류
          <select
            value={typeFilter}
            onChange={(event) => onTypeFilter(event.target.value as 'all' | RecordType)}
            className="rounded-full border border-line bg-card px-3 py-1.5 text-base text-ink"
          >
            <option value="all">전체</option>
            {RECORD_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      {unconfirmed > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-card px-5 py-3">
          <p className="text-base text-muted">
            AI 영역 제안을 확인하지 않은 기록 <strong className="text-ink">{unconfirmed}건</strong>
          </p>
          <button
            type="button"
            onClick={onConfirmAll}
            className="rounded-full px-4 py-1.5 text-base font-semibold text-step-ink hover:bg-step"
          >
            제안대로 모두 확인
          </button>
        </div>
      ) : null}

      <ul className="space-y-3">
        {visible.map((record) => (
          <RecordRow
            key={record.id}
            record={record}
            checked={selected.has(record.id)}
            isConfirmed={confirmed.has(record.id)}
            onToggle={() => onToggle(record.id)}
            onArea={(area) => onArea(record.id, area)}
          />
        ))}
        {visible.length === 0 ? (
          <li className="rounded-[18px] bg-card px-5 py-8 text-center text-base text-muted">
            이 조건에 해당하는 기록이 없습니다.
          </li>
        ) : null}
      </ul>
    </div>
  )
}

function RecordRow({
  record,
  checked,
  isConfirmed,
  onToggle,
  onArea,
}: {
  record: SelRecord
  checked: boolean
  isConfirmed: boolean
  onToggle: () => void
  onArea: (area: AreaId) => void
}) {
  const [open, setOpen] = useState(false)
  const inputId = `pick-${record.id}`
  return (
    <li className={`rounded-[18px] px-4 py-4 md:px-5 ${checked ? 'bg-card' : 'bg-soft'}`}>
      <div className="flex items-start gap-4">
        <input
          id={inputId}
          type="checkbox"
          className="mt-1.5 h-5 w-5 shrink-0 accent-accent"
          checked={checked}
          onChange={onToggle}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <label htmlFor={inputId} className={`min-w-0 cursor-pointer ${checked ? '' : 'text-muted'}`}>
              <span className="text-base font-semibold">{record.activity}</span>
              <span className="ml-2 text-sm text-muted">
                {formatRecordDate(record.date, record.weekday)} · {record.type}
              </span>
            </label>
            <AreaPicker record={record} isConfirmed={isConfirmed} onArea={onArea} />
          </div>
          <p className={`mt-1 text-base leading-7 ${checked ? 'text-ink' : 'text-muted'} ${open ? '' : 'line-clamp-1'}`}>
            {record.content}
          </p>
          {open ? (
            <div className="mt-2 space-y-2 text-base leading-7">
              <p className="text-muted">상황 · {record.context}</p>
              {record.childWords ? <p className="text-point-ink">아이의 말 “{record.childWords}”</p> : null}
            </div>
          ) : null}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="mt-1 rounded-full text-sm font-semibold text-muted hover:text-ink"
          >
            {open ? '접기' : '자세히'}
          </button>
        </div>
      </div>
    </li>
  )
}

/** 영역 하나를 보여 주는 단추. 누르면 4개 영역 중 고르고, 고르는 순간 교사가 확인한 것이 됩니다. */
function AreaPicker({
  record,
  isConfirmed,
  onArea,
}: {
  record: SelRecord
  isConfirmed: boolean
  onArea: (area: AreaId) => void
}) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const area = AREAS.find((item) => item.id === record.area)!

  useEffect(() => {
    if (!open) return
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && boxRef.current?.contains(event.target)) return
      setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${record.activity} 영역: ${area.label}${isConfirmed ? '' : ', AI 제안 확인 전'}`}
        onClick={() => setOpen((value) => !value)}
        className={`nowrap-label inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${
          isConfirmed ? AREA_CLASS[area.id].tag : 'border border-dashed border-muted bg-card text-ink'
        }`}
      >
        {isConfirmed ? area.label : `AI 제안 · ${area.label}`}
        <ChevronDown className="h-4 w-4" aria-hidden />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="영역 고르기"
          className="absolute right-0 top-full z-30 mt-2 w-56 rounded-[18px] border border-line bg-card p-2"
        >
          {AREAS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                role="option"
                aria-selected={item.id === record.area}
                onClick={() => {
                  onArea(item.id)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-full px-3 py-1.5 text-left text-base hover:bg-soft ${
                  item.id === record.area ? 'font-semibold text-ink' : 'text-muted'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${AREA_CLASS[item.id].bar}`} />
                  {item.label}
                </span>
                {item.id === record.aiSuggestedArea ? <span className="text-sm text-muted">AI 제안</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`nowrap-label rounded-full px-3.5 py-1.5 text-base font-semibold ${
        active ? 'bg-step text-step-ink' : 'text-muted hover:bg-card'
      }`}
    >
      {children}
    </button>
  )
}

export function AreaTag({ areaId, label }: { areaId: AreaId; label: string }) {
  const tone = AREA_CLASS[areaId]
  return (
    <span
      className={`nowrap-label inline-flex items-center rounded-full px-3 py-1 text-base font-semibold ${tone.tag}`}
    >
      {label}
    </span>
  )
}

export function selectionSummary(selectedIds: string[], areaById: Record<string, AreaId>) {
  const selected = new Set(selectedIds)
  const assigned = RECORDS.map((record) => ({ ...record, area: areaById[record.id] ?? record.area }))
  const counts = countByArea(assigned.filter((record) => selected.has(record.id)))
  return { total: selectedIds.length, counts }
}
