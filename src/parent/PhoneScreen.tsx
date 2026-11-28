import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  /** 왼쪽 굵은 글. onBack이 있으면 「‹ 글」 뒤로 가기 버튼. */
  title: string
  onBack?: () => void
  /** 오른쪽 작은 글. */
  right?: ReactNode
  /** 화면 아래 고정 칸(주 버튼). */
  footer?: ReactNode
  children: ReactNode
  /** 바뀌면 본문 스크롤을 맨 위로. */
  scrollKey?: string
}

/** 학부모 폰 화면 한 장: 위 줄 + 스크롤 본문 + 아래 고정 버튼 (시안 .p). */
export default function PhoneScreen({ title, onBack, right, footer, children, scrollKey }: Props) {
  const bodyRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [scrollKey])

  return (
    <div className="flex h-full flex-col bg-white leading-[1.55]">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-[18px] py-3.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="-ml-1 rounded-full px-1 text-[15.5px] font-extrabold text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span aria-hidden>‹ </span>
            {title}
          </button>
        ) : (
          <b className="text-[15.5px] font-extrabold text-ink">{title}</b>
        )}
        {right ? <span className="text-[13px] text-muted">{right}</span> : null}
      </div>
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-3 p-4">{children}</div>
      </div>
      {footer ? <div className="shrink-0 border-t border-line px-4 pt-3 pb-[22px]">{footer}</div> : null}
    </div>
  )
}
