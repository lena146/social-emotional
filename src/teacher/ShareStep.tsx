import { useState } from 'react'
import { AI_PICKS, GUARDIANS, RECORDS, SHEET_BY_RECORD } from '../data/mock.ts'
import type { SharedReport } from '../lib/storage.ts'
import { ParentHomeScreen } from '../parent/ParentReport.tsx'
import { ActivitySheet, Card } from '../ui/index.ts'
import { CheckRow, RecordChip } from './parts.tsx'

type Props = {
  selectedIds: string[]
  sharedOn: Record<string, boolean>
  guardianOn: Record<string, boolean>
  preview: SharedReport
  onShared: (id: string, on: boolean) => void
  onGuardian: (id: string, on: boolean) => void
}

/** 미리보기 폰: 390px 학부모 화면을 0.74배로 줄여 보여 줍니다(누를 수 없음). */
const SCALE = 284 / 390

/** T1d 공유: 받는 사람 + 학부모에게 보일 활동 기록 5 + 나머지 기록 공개 + 오른쪽 학부모 화면 미리보기. */
export default function ShareStep({ selectedIds, sharedOn, guardianOn, preview, onShared, onGuardian }: Props) {
  const [open, setOpen] = useState(false)
  const selected = RECORDS.filter((record) => selectedIds.includes(record.id))
  const picks = AI_PICKS.flatMap((id) => {
    const record = selected.find((item) => item.id === id)
    return record && sharedOn[id] !== false ? [record] : []
  })
  const rest = selected.filter((record) => !picks.includes(record))
  const hidden = rest.filter((record) => !sharedOn[record.id]).length

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_316px]">
      <div className="flex min-w-0 flex-col gap-3.5">
        <Card className="px-5 py-5">
          <h2 className="text-base font-bold text-ink">받는 사람</h2>
          <div className="mt-2.5 flex flex-wrap gap-x-[22px] gap-y-2">
            {GUARDIANS.map((guardian) => (
              <CheckRow key={guardian.id} checked={guardianOn[guardian.id] === true} onChange={() => onGuardian(guardian.id, !guardianOn[guardian.id])}>
                {guardian.label}
              </CheckRow>
            ))}
          </div>
        </Card>

        <Card className="px-5 py-5">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">학부모에게 보일 활동 기록 {picks.length}</h2>
          <ul className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {picks.map((record) => {
              const sheet = SHEET_BY_RECORD[record.id]
              return (
                <li key={record.id}>
                  {sheet ? <ActivitySheet id={sheet} /> : null}
                  <div className="mt-1.5 text-[14.5px] font-bold text-ink">{record.activity}</div>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 border-t border-line pt-3">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="flex w-full items-center justify-between gap-3 text-left text-[13px] text-muted focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>
                나머지 기록 {rest.length}건 · {hidden === 0 ? '모두 공개' : `${hidden}건 숨김`}
              </span>
              <span>{open ? '접기 ▴' : '펼치기 ▾'}</span>
            </button>
            {open ? (
              <ul className="mt-3 flex flex-col gap-2">
                {rest.map((record) => (
                  <li key={record.id} className="flex items-center gap-3 rounded-input border border-line px-3 py-2">
                    <span className="min-w-0 flex-1 text-sm text-ink">{record.activity}</span>
                    <RecordChip record={record} />
                    <CheckRow checked={sharedOn[record.id] === true} onChange={() => onShared(record.id, !sharedOn[record.id])}>
                      <span className="text-[13px]">공개</span>
                    </CheckRow>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="max-xl:mx-auto">
        <div className="mb-2 text-[12.5px] font-bold text-muted">학부모 화면 미리보기 · 휴대폰</div>
        <div className="w-[300px] overflow-hidden rounded-[34px] border-8 border-ink bg-white">
          <div style={{ height: 640 }} className="relative overflow-hidden" inert>
            <div style={{ width: 390, height: 640 / SCALE, transform: `scale(${SCALE})`, transformOrigin: 'top left' }}>
              <ParentHomeScreen report={preview} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
