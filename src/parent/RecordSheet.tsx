import { SHEET_BY_RECORD } from '../data/mock.ts'
import type { SelRecord } from '../data/mock.ts'
import { ActivitySheet } from '../ui/index.ts'
import { formatRecordDate } from '../lib/date.ts'
import ArtifactVisual from './ArtifactVisual.tsx'
import Sheet from './Sheet.tsx'

/** 학부모 화면의 「수업 활동 기록」 시트(AI 대화의 참고 기록 태그에서 열림). 다른 화면에서도 가져다 쓸 수 있습니다. */
export default function RecordSheet({ records, onClose }: { records: SelRecord[]; onClose: () => void }) {
  return (
    <Sheet title="수업 활동 기록" layer="z-40" onClose={onClose}>
      <div className="space-y-3">
        {records.map((record) => (
          <RecordCard key={record.id} record={record} />
        ))}
      </div>
    </Sheet>
  )
}

export function RecordCard({ record }: { record: SelRecord }) {
  return (
    <article className="space-y-2 rounded-[18px] bg-soft p-4">
      {SHEET_BY_RECORD[record.id] ? <ActivitySheet id={SHEET_BY_RECORD[record.id]} /> : <ArtifactVisual record={record} />}
      <p className="text-base font-semibold text-ink">
        {formatRecordDate(record.date, record.weekday)} · <span className="text-accent">{record.activity}</span>
      </p>
      <p className="text-sm leading-6 text-muted">{record.context}</p>
      <p className="text-base leading-7 text-ink">{record.content}</p>
      {record.childWords ? (
        <p className="rounded-[18px] rounded-bl-[4px] bg-point px-3 py-2 text-base leading-7 text-point-ink">
          활동지에 쓴 말 “{record.childWords}”
        </p>
      ) : null}
    </article>
  )
}
