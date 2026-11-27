// 관찰 기록 시트 — ParentReport.tsx의 시트와 같은 모양 (ParentReport는 고치지 않고 S2용으로 옮김)
import { useContext, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { SelRecord } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import ArtifactVisual from '../parent/ArtifactVisual.tsx'
import { PhoneHostContext } from '../parent/PhoneHost.tsx'

export default function RecordSheet({
  records,
  onClose,
}: {
  records: SelRecord[] | null
  onClose: () => void
}) {
  const host = useContext(PhoneHostContext)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!records) return
    const previous = document.activeElement
    closeRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [records])

  if (!host || !records || records.length === 0) return null

  return createPortal(
    <div
      className="absolute inset-0 z-30 flex flex-col justify-end bg-ink/40"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="관찰 기록"
        className="sheet-up max-h-[75%] overflow-y-auto rounded-t-[18px] bg-card px-5 py-5"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">관찰 기록</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-base font-semibold text-muted"
          >
            닫기
          </button>
        </div>
        <div className="space-y-3">
          {records.map((record) => (
            <article key={record.id} className="space-y-2 rounded-[18px] bg-soft p-4">
              <ArtifactVisual record={record} />
              <p className="text-base font-semibold">{formatRecordDate(record.date, record.weekday)}</p>
              <p className="text-base font-semibold text-accent">{record.activity}</p>
              <p className="text-base leading-8">
                <span className="font-semibold">상황 </span>
                {record.context}
              </p>
              <p className="text-base leading-8">{record.content}</p>
              {record.childWords ? (
                <p className="rounded-[18px] rounded-bl-[4px] bg-point px-3 py-2 text-base leading-8 text-point-ink">
                  아이의 말 “{record.childWords}”
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </div>,
    host,
  )
}
