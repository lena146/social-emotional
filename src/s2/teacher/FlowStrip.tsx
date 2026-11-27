// 한 달의 흐름 띠 (ParentReport의 흐름 띠와 같은 모양, 교사 화면용).
import { AREAS, PERIOD, RECORDS, recordsByDate } from '../../data/mock.ts'
import { formatMonthDay, formatRecordDate } from '../../lib/date.ts'
import { AREA_CLASS } from '../../teacher/areas.ts'

const DATED = recordsByDate(RECORDS)

export default function FlowStrip({ highlightIds }: { highlightIds: string[] }) {
  const hot = new Set(highlightIds)
  return (
    <div>
      <div className="flex justify-between text-sm text-muted">
        <span>{formatMonthDay(PERIOD.start)}</span>
        <span>{PERIOD.label} 한 달의 흐름</span>
        <span>{formatMonthDay(PERIOD.end)}</span>
      </div>
      <div className="relative mt-3 h-8">
        <span className="absolute top-1/2 right-1 left-1 h-0.5 -translate-y-1/2 bg-line" />
        <div className="relative flex h-full items-center justify-between">
          {DATED.map((record) => {
            const on = hot.has(record.id)
            return (
              <span
                key={record.id}
                title={`${formatRecordDate(record.date, record.weekday)} ${record.activity}`}
                className={`relative z-10 shrink-0 rounded-full transition-all ${AREA_CLASS[record.area].bar} ${
                  on ? 'h-7 w-7 ring-2 ring-ink' : 'h-3 w-3 opacity-60'
                }`}
              />
            )
          })}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {AREAS.map((area) => (
          <span key={area.id} className="flex items-center gap-1.5 text-sm text-muted">
            <span className={`h-2 w-2 rounded-full ${AREA_CLASS[area.id].bar}`} />
            {area.label}
          </span>
        ))}
      </div>
    </div>
  )
}
