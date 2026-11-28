import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import PhoneFrame from '../parent/PhoneFrame.tsx'
import { Button } from '../ui/index.ts'
import { PendingLabel } from '../ui/Loading.tsx'

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** 학부모 공용 폰 틀(데스크톱은 테두리, 휴대폰은 전체 화면). */
export function S4Phone({ children, tabs = false }: { children: ReactNode; tabs?: boolean }) {
  return <PhoneFrame tab={tabs ? 'practice' : undefined}>{children}</PhoneFrame>
}

type ScreenProps = {
  title: string
  /** 오른쪽 작은 글(예: 「2 / 4」) */
  count?: string
  onBack?: () => void
  footer?: ReactNode
  scrollRef?: React.Ref<HTMLDivElement>
  children: ReactNode
}

/** 위 제목 줄 · 가운데 스크롤 · 아래 버튼. 겹치지 않게 세로로 나눕니다. */
export function Screen({ title, count, onBack, footer, scrollRef, children }: ScreenProps) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-line px-[18px]">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={`이전 단계 · 지금 ${title}`}
            className={`-ml-2 flex min-h-10 items-center gap-0.5 rounded-full pr-2 text-[15.5px] font-extrabold text-ink ${FOCUS}`}
          >
            <ChevronLeft className="size-5" aria-hidden />
            {title}
          </button>
        ) : (
          <h1 className="text-[15.5px] font-extrabold">{title}</h1>
        )}
        {count ? <span className="text-[13px] text-muted">{count}</span> : null}
      </header>
      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {children}
      </div>
      {footer ? <footer className="shrink-0 border-t border-line bg-paper px-4 pt-3 pb-[22px]">{footer}</footer> : null}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  pending,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  /** 누른 뒤 잠깐 보일 대기 문구(점 세 개와 함께). */
  pending?: string | null
}) {
  return (
    <Button block onClick={onClick} disabled={disabled} aria-busy={pending ? true : undefined}>
      <PendingLabel pending={Boolean(pending)} label={children} pendingLabel={pending} />
    </Button>
  )
}

/** 작은 회색 머리말 */
export function Label({ children, as: Tag = 'p' }: { children: ReactNode; as?: 'p' | 'h2' | 'h3' | 'label' }) {
  return <Tag className="text-[12.5px] font-bold text-muted">{children}</Tag>
}

/** 체크 상자 모양(20px). */
export function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-grid size-5 shrink-0 place-items-center rounded-md border-[1.5px] ${on ? 'border-ink bg-ink' : 'border-[#C9C4D4] bg-white'}`}
    >
      {on ? (
        <svg viewBox="0 0 16 16" width="12" height="12">
          <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  )
}
