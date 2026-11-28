import { Fragment, useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { READING_FLOW } from '../data/mock.ts'
import type { AreaId } from '../data/mock.ts'
import { Button, Card } from '../ui/index.ts'
import PhoneScreen from './PhoneScreen.tsx'

const BOX_COLOR: Record<AreaId, string> = {
  mind: 'bg-[#FF9F7E]',
  self: 'bg-[#A88DF5]',
  relation: 'bg-[#5FC79F]',
  community: 'bg-[#F2C14E]',
}

type Props = {
  onClose: () => void
  onFinished: () => void
  onAskTeacher: () => void
}

/**
 * P1b1 → P1b2 → P1b3 「리포트를 읽는 법」 세 화면 흐름 (고민 5).
 * 사진 비유 → 이렇게 읽어 주세요 → 기록 횟수 칸 + 선생님께 질문 남기기.
 */
export default function ReadingGuide({ onClose, onFinished, onAskTeacher }: Props) {
  const [page, setPage] = useState<1 | 2 | 3>(1)

  useEffect(() => {
    if (page === 3) onFinished()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const back = () => (page === 1 ? onClose() : setPage((page - 1) as 1 | 2))
  const next = () => (page === 3 ? onClose() : setPage((page + 1) as 2 | 3))

  return (
    <PhoneScreen
      title="리포트를 읽는 법"
      onBack={back}
      right={`${page} / 3`}
      scrollKey={String(page)}
      footer={
        <Button block onClick={next}>
          {page === 3 ? '리포트로 돌아가기' : '다음'}
        </Button>
      }
    >
      {page === 1 ? <PhotoPage /> : page === 2 ? <ReadPage /> : <CountPage onAskTeacher={onAskTeacher} />}
    </PhoneScreen>
  )
}

function PhotoPage() {
  const flow = READING_FLOW.photo
  return (
    <>
      <Card className="px-4 py-[22px] text-center">
        <svg viewBox="0 0 200 110" className="mx-auto w-[200px]" aria-hidden>
          <rect x="10" y="10" width="180" height="90" rx="12" fill="#F4F0FE" />
          <rect x="62" y="22" width="76" height="66" rx="8" fill="#fff" stroke="#2B2540" strokeWidth="2" />
          <circle cx="100" cy="48" r="10" fill="#A8E3CF" />
          <path d="M82 80 q18 -22 36 0" fill="#A8E3CF" />
          <g fill="#DCD6EA">
            <circle cx="34" cy="55" r="9" />
            <circle cx="166" cy="55" r="9" />
          </g>
        </svg>
        <h1 className="mt-2.5 text-[17px] font-extrabold tracking-[-0.02em] text-ink">{flow.title}</h1>
        <p className="mt-2 text-[14.5px] text-muted">{flow.body}</p>
      </Card>
      <Card className="px-4 py-3.5">
        <div className="text-[12.5px] font-bold text-muted">{flow.exampleLabel}</div>
        <p className="mt-1 text-[14.5px] text-ink">
          {flow.example.map(([plain, bold], index) => (
            <Fragment key={index}>
              {plain}
              {bold ? <b>{bold}</b> : null}
            </Fragment>
          ))}
        </p>
      </Card>
    </>
  )
}

function ReadPage() {
  const flow = READING_FLOW.read
  return (
    <>
      <h1 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">{flow.title}</h1>
      <Card className="px-4 py-3.5">
        <div className="text-[12.5px] font-bold text-muted">{flow.sentenceLabel}</div>
        <p className="mt-0.5 font-bold text-ink">{flow.sentence}</p>
        <div className="mt-3 rounded-input bg-mint-t px-3.5 py-3 text-[14.5px]">
          <b className="text-[#1F6B4C]">○ 이렇게 읽어요</b>
          <p className="mt-0.5 text-ink">{flow.good}</p>
        </div>
        <div className="mt-2 rounded-input border-[1.5px] border-dashed border-line-strong px-3.5 py-3 text-[14.5px] text-muted">
          <b>△ 아직 이렇게 단정하긴 일러요</b>
          <p className="mt-0.5">{flow.early}</p>
        </div>
      </Card>
    </>
  )
}

function CountPage({ onAskTeacher }: { onAskTeacher: () => void }) {
  const flow = READING_FLOW.count
  return (
    <>
      <h1 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">{flow.title}</h1>
      {flow.items.map((item) => (
        <Card key={item.name} className="px-4 py-3.5">
          <b className="text-ink">{item.name}</b>
          <div className="mt-2.5 flex items-center gap-[5px]" role="img" aria-label={`5칸 중 ${item.count}칸 · ${item.countLabel}`}>
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={`inline-block size-[22px] rounded-[7px] ${index < item.count ? BOX_COLOR[item.area] : 'border-[1.5px] border-dashed border-line-strong'}`}
              />
            ))}
            <span className="ml-1.5 text-[13px] text-muted">{item.countLabel}</span>
          </div>
          <p className="mt-2.5 text-sm text-ink">{item.body}</p>
        </Card>
      ))}
      <p className="text-[13px] text-muted">{flow.note}</p>
      <button
        type="button"
        onClick={onAskTeacher}
        className="flex items-center justify-between rounded-[16px] border border-line bg-card px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="text-sm font-bold text-ink">{flow.ask}</span>
        <ChevronRight className="size-4 text-muted" aria-hidden />
      </button>
    </>
  )
}
