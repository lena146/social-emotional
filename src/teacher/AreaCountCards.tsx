import { AREAS } from '../data/mock.ts'
import type { AreaId } from '../data/mock.ts'
import { AREA_CLASS } from './areas.ts'

type Props = {
  counts: Record<AreaId, number>
  totals?: Record<AreaId, number>
  columns: 2 | 4
}

export default function AreaCountCards({ counts, totals, columns }: Props) {
  return (
    <div className={columns === 4 ? 'grid grid-cols-4 gap-3' : 'grid grid-cols-2 gap-3'}>
      {AREAS.map((area) => {
        const tone = AREA_CLASS[area.id]
        return (
          <article
            key={area.id}
            className={`flex items-center justify-between rounded-[18px] border-l-4 bg-soft p-3.5 ${tone.edge}`}
          >
            <div>
              <span className="block text-sm text-muted">{area.label}</span>
              <span className={`text-base font-bold ${tone.ink}`}>
                {counts[area.id]}건{totals ? ' 선택' : ''}
              </span>
            </div>
            {totals ? <span className="text-sm text-muted">전체 {totals[area.id]}건</span> : null}
          </article>
        )
      })}
    </div>
  )
}
