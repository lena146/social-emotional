import { AI_PICKS, AREA_RECORD_ORDER, RECORDS, SHEET_BY_RECORD } from '../data/mock.ts'
import type { AreaId } from '../data/mock.ts'
import { ActivitySheet, Button, Card } from '../ui/index.ts'
import { AREA_ORDER, AreaHead, CheckRow, RecordChip } from './parts.tsx'

const BY_ID = new Map(RECORDS.map((record) => [record.id, record]))

/** 선택 요약: 고른 건수와 영역 포함 여부. */
export function selectionSummary(selectedIds: string[]) {
  const picked = RECORDS.filter((record) => selectedIds.includes(record.id))
  const areas = new Set<AreaId>(picked.map((record) => record.area))
  const missing = AREA_ORDER.filter((area) => !areas.has(area))
  return { total: picked.length, areaCount: areas.size, missing }
}

type Props = {
  selectedIds: string[]
  onToggle: (id: string) => void
  onRecommend: () => void
}

/** T1a 기록 고르기: AI가 고른 핵심 기록 5(활동지 그림) + 영역별 기록 4칸 체크 목록. */
export default function RecordSelectStep({ selectedIds, onToggle, onRecommend }: Props) {
  const selected = new Set(selectedIds)
  return (
    <div className="flex flex-col gap-5">
      <Card className="px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">AI가 고른 핵심 기록 5</h2>
            <p className="mt-0.5 text-[13px] text-muted">네 영역이 고루 담기도록 골랐어요. 빼거나 바꿀 수 있어요.</p>
          </div>
          <Button size="sm" variant="secondary" onClick={onRecommend}>
            추천대로 담기
          </Button>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {AI_PICKS.map((id) => {
            const record = BY_ID.get(id)
            const sheet = SHEET_BY_RECORD[id]
            if (!record || !sheet) return null
            const on = selected.has(id)
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onToggle(id)}
                  className={`block w-full rounded-input text-left transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    on ? '' : 'opacity-40'
                  }`}
                >
                  <ActivitySheet id={sheet} />
                  <span className="mt-2 block text-[15px] font-bold text-ink">{record.activity}</span>
                  <span className="mt-1 flex items-center gap-1.5">
                    <RecordChip record={record} />
                    {on ? null : <span className="text-[13px] text-muted">빠짐</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="flex items-baseline gap-2.5">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">영역별 기록</h2>
        <span className="text-sm text-muted">
          {RECORDS.length}건 중 {selectedIds.length}건 선택
        </span>
      </div>
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {AREA_ORDER.map((area) => {
          const ids = AREA_RECORD_ORDER[area]
          return (
            <Card key={area} tone={`area-${area}`} className="px-5 py-5">
              <AreaHead area={area} end={`${ids.length}건`} />
              <div className="mt-3.5 flex flex-col gap-2.5">
                {ids.map((id) => {
                  const record = BY_ID.get(id)
                  if (!record) return null
                  const name = record.type === '관찰 메모' && SHEET_BY_RECORD[id] === 'memo' ? `${record.activity} · 관찰 메모` : record.activity
                  return (
                    <CheckRow key={id} checked={selected.has(id)} onChange={() => onToggle(id)}>
                      {name}
                    </CheckRow>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
