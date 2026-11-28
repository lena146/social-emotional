// 학부모 화면 한 장의 틀 (시안의 .pbar · .pm · .pfoot): 위 제목 줄 + 가운데 스크롤 + 아래 주 버튼.
import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../ui/index.ts'
import { PendingLabel } from '../../ui/Loading.tsx'

type Props = {
  title: string
  /** 뒤로: 함수면 화면 안 이동, 문자열이면 그 주소로. */
  back?: (() => void) | string
  right?: ReactNode
  /** 바뀌면 스크롤을 맨 위로. */
  scrollKey?: string
  /** pending: 누른 뒤 잠깐 보일 대기 문구(점 세 개와 함께). */
  action: { label: string; onClick: () => void; disabled?: boolean; pending?: string | null }
  children: ReactNode
}

export default function Shell({ title, back, right, scrollKey, action, children }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
  }, [scrollKey])

  const backInner = (
    <>
      <ChevronLeft className="size-5 shrink-0" aria-hidden />
      <span className="truncate">{title}</span>
    </>
  )
  const backClass =
    'flex min-w-0 items-center gap-0.5 text-[15.5px] font-extrabold focus-visible:outline-2 focus-visible:outline-accent'

  return (
    <div className="flex h-full flex-col bg-white">
      <div data-reset-tap className="flex shrink-0 touch-manipulation items-center justify-between gap-3 border-b border-line py-3.5 pr-[18px] pl-3.5">
        {back === undefined ? (
          <b className="truncate text-[15.5px] font-extrabold">{title}</b>
        ) : typeof back === 'string' ? (
          <Link to={back} className={backClass} aria-label={`뒤로 · ${title}`}>
            {backInner}
          </Link>
        ) : (
          <button type="button" onClick={back} className={backClass} aria-label={`뒤로 · ${title}`}>
            {backInner}
          </button>
        )}
        {right ? <span className="shrink-0 text-[14.3px] text-muted">{right}</span> : null}
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-3 p-4">{children}</div>
      </div>
      <div className="shrink-0 border-t border-line px-4 pt-3 pb-[22px]">
        <Button block onClick={action.onClick} disabled={action.disabled}>
          <PendingLabel pending={Boolean(action.pending)} label={action.label} pendingLabel={action.pending} />
        </Button>
      </div>
    </div>
  )
}

/** 학부모 화면 카드 (모서리 16, 안 여백 14·16). look은 선·바탕(기본: 1px 선 + 흰 바탕). */
export function PCard({
  look = 'border border-line bg-card',
  className = '',
  children,
}: {
  look?: string
  className?: string
  children: ReactNode
}) {
  return <div className={`rounded-[16px] px-4 py-3.5 ${look} ${className}`}>{children}</div>
}
