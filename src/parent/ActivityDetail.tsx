import { useEffect, useRef } from 'react'
import { Loader, X } from 'lucide-react'
import { ACTIVITY_DETAILS, REPORT_RECORD_MAP, longDate } from '../data/parentReport.ts'
import { ActivitySheet, characterUrl } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AreaPill } from './ParentReport.tsx'

type Props = {
  index: number
  onIndex: (index: number) => void
  onClose: () => void
  onAsk: () => void
}

/**
 * 1-6 활동 자세히 (Figma 254:1748). 하람이 작품 7개를 날짜순으로 한 장씩 넘겨 봅니다.
 * 하람이의 말은 손글씨가 아니라 본문 글꼴 굵게. 활동지 그림 안의 손글씨는 그대로.
 */
export default function ActivityDetail({ index, onIndex, onClose, onAsk }: Props) {
  const detail = ACTIVITY_DETAILS[index]
  const record = REPORT_RECORD_MAP.get(detail.recordId)!
  const total = ACTIVITY_DETAILS.length
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const last = index === total - 1

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [index])

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="flex h-full flex-col bg-white leading-[1.5]" role="dialog" aria-modal="true" aria-label={`활동 자세히 · ${record.activity}`}>
      <div className="shrink-0 px-[18px] pt-2">
        <div className="flex gap-1" aria-hidden>
          {ACTIVITY_DETAILS.map((item, itemIndex) => (
            <span key={item.recordId} className={`h-1 flex-1 rounded-full ${itemIndex <= index ? 'bg-ink' : 'bg-[#e3dfea]'}`} />
          ))}
        </div>
        <div className="flex items-center justify-between pt-3">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-peach-t">
              <img src={characterUrl('cast-mongi')} alt="" aria-hidden className="h-[26px] w-7 object-contain" />
            </span>
            <b className="text-[15px] font-bold text-ink">하람이의 10월</b>
            <span className="text-[14.3px] text-muted">
              {index + 1} / {total}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫고 리포트로"
            className="flex size-9 items-center justify-center rounded-full text-muted focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X className="size-[22px]" strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </div>

      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
        <div key={detail.recordId} className="step-in flex flex-col px-4 pt-3.5 pb-4">
          <div>
            <AreaPill area={record.area} />
          </div>
          <h1 className="mt-3 text-2xl leading-[1.3] font-extrabold tracking-[-0.02em] text-ink">{record.activity}</h1>
          <p className="mt-3 text-[13.3px] text-muted">
            {longDate(record.date)} · 하람이 작품 · {detail.kind}
          </p>
          <div className="mt-3 overflow-hidden rounded-[20px] border border-line bg-white px-px pt-px pb-2">
            <ActivitySheet id={detail.sheet} className="rounded-none border-0" label={`${record.activity} 활동지 · ${AREA_NAME[record.area]}`} />
          </div>
          <p className="mt-3 text-base leading-[1.55] font-semibold text-ink">{detail.line}</p>

          <section className="mt-3 rounded-[16px] border border-line bg-white px-[17px] py-3.5">
            <h2 className="text-[13.8px] font-bold text-[#4b3fb0]">이 활동은</h2>
            <p className="mt-1.5 text-sm text-ink">{detail.about}</p>
          </section>

          <section className="mt-3 rounded-[16px] bg-lav-t px-4 py-3.5">
            <h2 className="text-[13.8px] font-bold text-[#4b3fb0]">하람이의 말, 이런 뜻이에요</h2>
            {detail.quotes.map((quote, quoteIndex) => (
              <div key={quote.text} className={quoteIndex > 0 ? 'mt-2.5 border-t border-[#dcd6fa] pt-2.5' : 'mt-2.5'}>
                <p className={`text-[17px] leading-[1.25] font-bold ${quote.tone === 'red' ? 'text-[#c4282d]' : 'text-ink'}`}>{quote.text}</p>
                <p className="mt-0.5 text-sm text-ink">{quote.meaning}</p>
              </div>
            ))}
          </section>

          <section className="mt-3 rounded-[16px] border border-line bg-white px-[17px] py-3.5">
            <h2 className="text-[13.8px] font-bold text-muted">선생님이 본 모습</h2>
            <p className="mt-1 text-sm leading-[1.55] text-ink">{detail.teacherSaw}</p>
          </section>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 pt-3 pb-[22px]">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
          className="nowrap-label h-11 rounded-full border border-line-strong bg-white px-[18px] text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
        >
          ‹ 이전
        </button>
        <button
          type="button"
          onClick={onAsk}
          className="nowrap-label flex items-center gap-1.5 rounded-full px-2 py-2 text-[14.3px] text-muted focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Loader className="size-4" strokeWidth={2} aria-hidden />
          AI에게 묻기
        </button>
        <button
          type="button"
          onClick={() => (last ? onClose() : onIndex(index + 1))}
          className="nowrap-label h-[45px] rounded-full bg-ink px-[22px] text-[14.5px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {last ? '리포트로 ›' : '다음 활동 ›'}
        </button>
      </div>
    </div>
  )
}
