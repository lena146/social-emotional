import type { ReactNode } from 'react'
import { AREAS, PERIOD, RECORDS, STUDENT, countByArea } from '../data/mock.ts'
import type { AreaId, RecordType } from '../data/mock.ts'
import AreaCountCards from './AreaCountCards.tsx'
import { AREA_CLASS } from './areas.ts'

const RECORD_TYPES: RecordType[] = ['활동 결과물', '관찰 메모', '개별 자료']

type Props = {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  confirmedIds: string[]
  typeFilter: 'all' | RecordType
  areaFilter: 'all' | AreaId
  onlySelected: boolean
  onTypeFilter: (value: 'all' | RecordType) => void
  onAreaFilter: (value: 'all' | AreaId) => void
  onOnlySelected: (value: boolean) => void
  onToggle: (id: string) => void
  onArea: (id: string, area: AreaId) => void
  onConfirm: (id: string) => void
}

function formatDate(date: string, weekday: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}월 ${Number(day)}일 (${weekday})`
}

export default function RecordSelectStep({
  selectedIds,
  areaById,
  confirmedIds,
  typeFilter,
  areaFilter,
  onlySelected,
  onTypeFilter,
  onAreaFilter,
  onOnlySelected,
  onToggle,
  onArea,
  onConfirm,
}: Props) {
  const selected = new Set(selectedIds)
  const confirmed = new Set(confirmedIds)
  const assigned = RECORDS.map((record) => ({ ...record, area: areaById[record.id] }))
  const totalCounts = countByArea(assigned)
  const selectedCounts = countByArea(assigned.filter((record) => selected.has(record.id)))

  const visible = assigned.filter((record) => {
    if (typeFilter !== 'all' && record.type !== typeFilter) return false
    if (areaFilter !== 'all' && record.area !== areaFilter) return false
    if (onlySelected && !selected.has(record.id)) return false
    return true
  })

  return (
    <div className="space-y-6">
      <p className="text-base text-muted">
        학급 리포트 관리 › 학생별 월간 리포트 ›{' '}
        <span className="rounded-full bg-step px-2.5 py-0.5 font-semibold text-step-ink">
          {STUDENT.name} 학생 ({PERIOD.label} 기록)
        </span>
      </p>

      <section className="space-y-5 rounded-[18px] bg-card p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-ink">{STUDENT.name}</h1>
            <span className="rounded-full bg-soft px-2.5 py-0.5 text-sm text-muted">{STUDENT.classLabel}</span>
          </div>
          <p className="mt-1 text-base text-muted">
            {PERIOD.label} 사회정서학습 기록{' '}
            <strong className="text-ink">
              총 {RECORDS.length}건 중 {selectedIds.length}건 선택
            </strong>
          </p>
        </div>
        <p className="rounded-[18px] bg-point px-4 py-3 text-base leading-8 text-point-ink">
          학부모에게 전할 리포트에 넣을 기록을 선택해 주세요. 체크를 끄면 그 기록만 출처로 한
          문장은 초안에 나오지 않습니다.
        </p>
        <AreaCountCards counts={selectedCounts} totals={totalCounts} columns={4} />
      </section>

      <section className="space-y-4 rounded-[18px] bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 text-base font-semibold text-muted">종류</span>
            <FilterChip active={typeFilter === 'all'} onClick={() => onTypeFilter('all')}>
              전체 ({RECORDS.length})
            </FilterChip>
            {RECORD_TYPES.map((type) => (
              <FilterChip key={type} active={typeFilter === type} onClick={() => onTypeFilter(type)}>
                {type} ({RECORDS.filter((record) => record.type === type).length})
              </FilterChip>
            ))}
          </div>
          <label className="flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-base">
            <input
              type="checkbox"
              className="h-4 w-4 accent-accent"
              checked={onlySelected}
              onChange={(event) => onOnlySelected(event.target.checked)}
            />
            선택 항목만 모아보기 ({selectedIds.length})
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-[18px] bg-soft p-2.5">
          <span className="px-2 text-base font-semibold text-muted">영역</span>
          <button
            type="button"
            onClick={() => onAreaFilter('all')}
            className={`rounded-full px-3 py-1 text-base font-semibold ${
              areaFilter === 'all' ? 'bg-accent text-on-accent' : 'text-muted'
            }`}
          >
            전체 영역
          </button>
          {AREAS.map((area) => {
            const tone = AREA_CLASS[area.id]
            const active = areaFilter === area.id
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => onAreaFilter(area.id)}
                className={`rounded-full px-3 py-1 text-base font-semibold ${tone.tag} ${
                  active ? 'ring-2 ring-accent' : ''
                }`}
              >
                {area.label} ({totalCounts[area.id]})
              </button>
            )
          })}
        </div>
      </section>

      <div className="space-y-3">
        {visible.map((record) => {
          const checked = selected.has(record.id)
          const area = AREAS.find((item) => item.id === record.area)!
          const suggested = AREAS.find((item) => item.id === record.aiSuggestedArea)!
          const isConfirmed = confirmed.has(record.id)
          return (
            <article
              key={record.id}
              className={`rounded-[18px] p-5 ${checked ? 'bg-card' : 'bg-soft'}`}
            >
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-accent"
                  checked={checked}
                  aria-label={`${formatDate(record.date, record.weekday)} ${record.activity} 선택`}
                  onChange={() => onToggle(record.id)}
                />
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="nowrap-label text-base font-bold text-accent">
                        {formatDate(record.date, record.weekday)}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-outline-variant" />
                      <span className="text-base font-semibold">{record.activity}</span>
                      <span className="rounded-full bg-soft px-2.5 py-0.5 text-base font-medium text-muted">
                        {record.type}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-muted">AI 제안</span>
                      <AreaTag areaId={suggested.id} label={suggested.label} />
                      <label className="sr-only" htmlFor={`area-${record.id}`}>
                        {record.activity} 영역
                      </label>
                      <select
                        id={`area-${record.id}`}
                        value={record.area}
                        onChange={(event) => onArea(record.id, event.target.value as AreaId)}
                        className="rounded-full border border-line bg-card px-3 py-1 text-base"
                      >
                        {AREAS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      {isConfirmed ? (
                        <span className="nowrap-label rounded-full bg-step px-2.5 py-1 text-base font-semibold text-step-ink">
                          확인됨
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onConfirm(record.id)}
                          className="nowrap-label rounded-full border border-line bg-card px-2.5 py-1 text-base font-semibold text-ink"
                        >
                          확인
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-base leading-8 text-muted">
                    <span className="font-semibold text-ink">상황 </span>
                    {record.context}
                  </p>
                  <p className="text-base leading-8">{record.content}</p>
                  {record.childWords ? (
                    <p className="rounded-[18px] bg-point px-4 py-3 text-base leading-8 text-point-ink">
                      <span className="font-semibold">아이의 말 </span>“{record.childWords}”
                    </p>
                  ) : null}
                  <p className="text-base text-muted">현재 영역 · {area.label}</p>
                </div>
              </div>
            </article>
          )
        })}
        {visible.length === 0 ? (
          <p className="rounded-[18px] bg-card px-5 py-8 text-center text-base text-muted">
            이 조건에 해당하는 기록이 없습니다.
          </p>
        ) : null}
      </div>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`nowrap-label rounded-full px-3.5 py-1.5 text-base font-semibold ${
        active ? 'bg-accent text-on-accent' : 'text-muted hover:bg-soft'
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
  const assigned = RECORDS.map((record) => ({ ...record, area: areaById[record.id] }))
  const counts = countByArea(assigned.filter((record) => selected.has(record.id)))
  return { total: selectedIds.length, counts }
}
