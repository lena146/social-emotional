import { AREAS, HIGHLIGHT_SCENE, PERIOD, REPORT_SHARED_DATE, recordsByDate } from '../data/mock.ts'
import type { SelRecord } from '../data/mock.ts'
import { formatMonthDay, formatRecordDate } from '../lib/date.ts'
import { AREA_CLASS } from '../teacher/areas.ts'

/** 한 달의 흐름 띠. 점을 누르면 그날의 기록을 넘겨줍니다. */
export default function MonthStrip({
  records,
  onPick,
}: {
  records: SelRecord[]
  onPick: (records: SelRecord[]) => void
}) {
  const dated = recordsByDate(records)
  if (dated.length === 0) return null
  const dates = [...new Set(dated.map((record) => record.date))]
  return (
    <div>
      <div className="flex justify-between text-sm text-muted">
        <span>{formatMonthDay(PERIOD.start)}</span>
        <span>{formatMonthDay(REPORT_SHARED_DATE)}</span>
      </div>
      <div className="relative mt-6">
        <span className="absolute top-1/2 right-1 left-1 h-0.5 -translate-y-1/2 bg-line" />
        <div className="relative flex items-center justify-between">
          {dates.map((date) => {
            const sameDay = dated.filter((record) => record.date === date)
            const first = sameDay[0]
            const featured = sameDay.some((record) => record.id === HIGHLIGHT_SCENE.recordId)
            return (
              <button
                key={date}
                type="button"
                aria-label={`${formatRecordDate(first.date, first.weekday)} ${sameDay.map((record) => record.activity).join(', ')}`}
                onClick={() => onPick(sameDay)}
                className={`relative z-10 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${AREA_CLASS[first.area].bar} ${
                  featured ? 'h-7 w-7 ring-2 ring-ink' : 'h-[22px] w-[22px]'
                }`}
              >
                {featured ? (
                  <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-ink">
                    한 장면
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-2 gap-y-1">
        {AREAS.map((area) => (
          <span key={area.id} className="flex items-center gap-2 text-sm text-muted">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${AREA_CLASS[area.id].bar}`} />
            {area.label}
          </span>
        ))}
      </div>
    </div>
  )
}
