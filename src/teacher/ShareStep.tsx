import { GUARDIANS, RECORDS, visibleSentences } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import type { SharedReport } from '../lib/storage.ts'
import ParentReport from '../parent/ParentReport.tsx'
import PhoneHost from '../parent/PhoneHost.tsx'

type Props = {
  selectedIds: string[]
  sharedOn: Record<string, boolean>
  guardianOn: Record<string, boolean>
  unconfirmedCount: number
  preview: SharedReport
  onShared: (id: string, on: boolean) => void
  onGuardian: (id: string, on: boolean) => void
  onGoConfirm: () => void
}

export default function ShareStep({
  selectedIds,
  sharedOn,
  guardianOn,
  unconfirmedCount,
  preview,
  onShared,
  onGuardian,
  onGoConfirm,
}: Props) {
  const selected = new Set(selectedIds)
  const records = RECORDS.filter((record) => selected.has(record.id))
  const sharedIds = records.filter((record) => sharedOn[record.id]).map((record) => record.id)
  const hiddenCount = visibleSentences(selectedIds).length - visibleSentences(sharedIds).length

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-5">
          {unconfirmedCount > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-card px-5 py-3">
              <p className="text-base text-muted">
                AI 영역 제안을 확인하지 않은 기록 <strong className="text-ink">{unconfirmedCount}건</strong>
              </p>
              <button
                type="button"
                onClick={onGoConfirm}
                className="rounded-full px-4 py-1.5 text-base font-semibold text-step-ink hover:bg-step"
              >
                기록 선택에서 확인
              </button>
            </div>
          ) : null}

          <section className="space-y-3 rounded-[18px] bg-card p-5 md:p-6">
            <h2 className="text-lg font-bold">받는 사람</h2>
            <div className="flex flex-wrap gap-6">
              {GUARDIANS.map((guardian) => (
                <label key={guardian.id} className="flex items-center gap-2 text-base">
                  <input
                    type="checkbox"
                    checked={guardianOn[guardian.id] ?? guardian.checked}
                    onChange={(event) => onGuardian(guardian.id, event.target.checked)}
                    className="h-5 w-5 accent-accent"
                  />
                  {guardian.label}
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-[18px] bg-card p-5 md:p-6">
            <div>
              <h2 className="text-lg font-bold">학부모에게 보여 줄 출처 기록</h2>
              <p className="mt-1 text-base text-muted">
                {sharedIds.length}건 공개 / {records.length}건
                {hiddenCount > 0 ? ` · 끈 기록에서 나온 문장 ${hiddenCount}개는 빠집니다` : ''}
              </p>
            </div>
            <ul className="divide-y divide-line">
              {records.map((record) => {
                const on = Boolean(sharedOn[record.id])
                return (
                  <li key={record.id} className="flex items-center justify-between gap-4 py-3">
                    <p className={`text-base ${on ? 'text-ink' : 'text-muted'}`}>
                      <span className="font-semibold">{record.activity}</span>
                      <span className="ml-2 text-sm text-muted">{formatRecordDate(record.date, record.weekday)}</span>
                    </p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`${record.activity} 공개`}
                      onClick={() => onShared(record.id, !on)}
                      className={`relative h-7 w-12 shrink-0 rounded-full ${on ? 'bg-accent' : 'bg-line'}`}
                    >
                      <span className={`absolute top-1 h-5 w-5 rounded-full bg-card ${on ? 'left-6' : 'left-1'}`} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[200px]" aria-label="학부모 화면 미리보기">
          <p className="mb-2 px-1 text-sm font-semibold text-muted">학부모 화면 미리보기</p>
          <PhoneHost className="h-[min(640px,calc(100vh-240px))] min-h-[480px] w-full max-w-[390px] overflow-hidden rounded-[18px] border border-line bg-paper">
            <ParentReport report={preview} />
          </PhoneHost>
        </aside>
      </div>
    </div>
  )
}
