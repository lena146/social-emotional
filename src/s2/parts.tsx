// 과업 #2 화면들이 같이 쓰는 작은 부품 (v0.3 시안의 .head · .chk · 라벨).
import type { ReactNode } from 'react'

/** 교사 화면 머리: 제목 28 + 설명 + 오른쪽 주 버튼(시안처럼 아래 고정 바와 같은 버튼). */
export function PageHead({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.02em]">{title}</h1>
        <p className="mt-1.5 text-[14.5px] leading-6 text-muted">{sub}</p>
      </div>
      {action ? <div className="hidden shrink-0 md:block">{action}</div> : null}
    </div>
  )
}

/** 작은 라벨 (12.5 Bold muted). */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-[12.5px] leading-5 font-bold text-muted ${className}`}>{children}</div>
}

/** 네모 체크 표시(20px). 누르는 일은 감싼 label/button이 맡습니다. */
export function CheckMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-grid size-5 shrink-0 place-items-center rounded-[6px] border-[1.5px] ${
        on ? 'border-ink bg-ink' : 'border-[#C9C4D4] bg-white'
      }`}
    >
      {on ? (
        <svg viewBox="0 0 16 16" width="12" height="12">
          <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  )
}

/** 고를 수 있는 알약(물어볼 점·탭). 고르면 ink 바탕. */
export function PickPill({
  on,
  onClick,
  disabled,
  children,
  size = 'sm',
}: {
  on: boolean
  onClick?: () => void
  disabled?: boolean
  children: ReactNode
  size?: 'sm' | 'md'
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        size === 'md' ? 'px-3.5 py-1 text-[13px] leading-6' : 'px-3 py-0.5 text-[12.5px] leading-6'
      } ${on ? 'bg-ink text-white' : 'bg-soft text-ink enabled:hover:bg-line'} disabled:cursor-default`}
    >
      {children}
    </button>
  )
}

/** 입력 칸 (모서리 12, 옅은 바탕). */
export const FIELD =
  'w-full rounded-input border border-line bg-[#FAF9FC] px-3 py-2.5 text-[14px] leading-6 text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none'
