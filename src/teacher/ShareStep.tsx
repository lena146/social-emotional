import { AREAS, GUARDIANS, PERIOD, RECORDS, STUDENT, visibleSentences } from '../data/mock.ts'
import type { AreaId } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import type { SharedReport } from '../lib/storage.ts'
import ParentReport from '../parent/ParentReport.tsx'
import PhoneHost from '../parent/PhoneHost.tsx'
import { AREA_CLASS } from './areas.ts'

type Props = {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  sharedOn: Record<string, boolean>
  guardianOn: Record<string, boolean>
  preview: SharedReport
  onShared: (id: string, on: boolean) => void
  onGuardian: (id: string, on: boolean) => void
}

export default function ShareStep({
  selectedIds,
  areaById,
  sharedOn,
  guardianOn,
  preview,
  onShared,
  onGuardian,
}: Props) {
  const selected = new Set(selectedIds)
  const records = RECORDS.filter((record) => selected.has(record.id)).map((record) => ({
    ...record,
    area: areaById[record.id] ?? record.area,
  }))
  const sharedIds = records.filter((record) => sharedOn[record.id]).map((record) => record.id)
  const hiddenCount = visibleSentences(selectedIds).length - visibleSentences(sharedIds).length

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-[18px] bg-card p-6">
        <p className="text-base text-muted">
          학급 리포트 관리 › 학생별 월간 리포트 ›{' '}
          <span className="font-semibold text-ink">
            {STUDENT.name} 학생 ({PERIOD.label} 리포트 공유)
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-ink">
            {STUDENT.name} 학생 {PERIOD.label} 사회정서학습 리포트 공유
          </h1>
          <span className="rounded-full bg-soft px-3 py-0.5 text-sm font-semibold">{STUDENT.classLabel}</span>
        </div>
        <p className="rounded-[18px] bg-point px-4 py-3 text-base leading-8 text-point-ink">
          끈 기록만 출처로 한 문장은 학부모용 리포트에서 빠집니다.
          {hiddenCount > 0 ? ` 지금 ${hiddenCount}개 문장이 빠집니다.` : ''}
        </p>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)_390px] items-start gap-5">
        <div className="space-y-5">
          <section className="space-y-4 rounded-[18px] bg-card p-6">
            <h2 className="text-lg font-bold">수신자 확인</h2>
            <div className="grid grid-cols-2 gap-3">
              {GUARDIANS.map((guardian) => (
                <label
                  key={guardian.id}
                  className="flex items-center gap-3 rounded-[18px] bg-soft px-4 py-4 text-base font-semibold"
                >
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

          <section className="space-y-4 rounded-[18px] bg-card p-6">
            <div>
              <h2 className="text-lg font-bold">출처 자료 공개 설정</h2>
              <p className="mt-1 text-base text-muted">
                {sharedIds.length}건 공개 / 선택한 기록 {records.length}건
              </p>
            </div>
            <div className="space-y-3">
              {records.map((record) => {
                const area = AREAS.find((item) => item.id === record.area)
                const on = Boolean(sharedOn[record.id])
                return (
                  <article
                    key={record.id}
                    className="flex items-start justify-between gap-4 rounded-[18px] bg-soft p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold">
                          {formatRecordDate(record.date, record.weekday)}
                        </span>
                        {area ? (
                          <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${AREA_CLASS[area.id].tag}`}>
                            {area.label}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-base font-semibold">{record.activity}</p>
                      <p className="text-base leading-7 text-muted">{on ? '학부모에게 보여 줌' : '보여 주지 않음'}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`${record.activity} 공개`}
                      onClick={() => onShared(record.id, !on)}
                      className={`relative mt-1 h-7 w-12 shrink-0 rounded-full ${on ? 'bg-accent' : 'bg-line'}`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-card ${on ? 'left-6' : 'left-1'}`}
                      />
                    </button>
                  </article>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="sticky top-24">
          <p className="mb-2 text-base font-semibold text-muted">학부모 화면 미리보기</p>
          <PhoneHost className="h-[720px] w-[390px] overflow-hidden rounded-[18px] border border-line bg-paper">
            <ParentReport report={preview} />
          </PhoneHost>
        </aside>
      </div>
    </div>
  )
}
