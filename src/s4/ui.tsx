import { useId, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import PhoneFrame from '../parent/PhoneFrame.tsx'

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** 학부모 공용 폰 틀(데스크톱은 테두리, 휴대폰은 전체 화면). */
export function S4Phone({ children }: { children: ReactNode }) {
  return <PhoneFrame>{children}</PhoneFrame>
}

type ScreenProps = {
  step: number // 0부터
  total: number
  label: string
  onBack?: () => void
  footer?: ReactNode
  scrollRef?: React.Ref<HTMLDivElement>
  children: ReactNode
}

/** 위 단계 표시 · 가운데 스크롤 · 아래 버튼. 겹치지 않게 세로로 나눕니다. */
export function Screen({ step, total, label, onBack, footer, scrollRef, children }: ScreenProps) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="이전 단계"
            className={`flex h-10 w-10 items-center justify-center rounded-full text-ink ${FOCUS}`}
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
        ) : (
          <span className="w-3" />
        )}
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{label}</span>
          {total > 0 ? ` · ${step + 1} / ${total}` : null}
        </p>
      </header>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-8">
        {children}
      </div>
      {footer ? <footer className="shrink-0 border-t border-line bg-paper px-5 py-4">{footer}</footer> : null}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
    >
      {children}
    </button>
  )
}

type TextBoxProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  hideLabel?: boolean
  onFocus?: () => void
  onBlur?: () => void
}

export function TextBox({ label, value, onChange, placeholder, rows = 3, hideLabel, onFocus, onBlur }: TextBoxProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'block text-base font-bold text-ink'}>
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        rows={rows}
        maxLength={500}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        className={`${hideLabel ? '' : 'mt-2'} block w-full resize-none rounded-[14px] border border-line bg-card px-4 py-3 text-base leading-7 text-ink placeholder:text-placeholder ${FOCUS}`}
      />
    </div>
  )
}

/** 펼친 내용이 화면 아래에 가려지지 않게 펼침 애니메이션 뒤 보이는 곳으로 옮깁니다. */
export function revealLater(node: HTMLElement | null) {
  window.setTimeout(() => node?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 200)
}

/** 누르면 펼치는 접힘 상자. 처음에는 닫혀 있습니다. */
export function Fold({ title, onOpen, children }: { title: string; onOpen?: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()
  function toggle() {
    const next = !open
    setOpen(next)
    if (next) {
      onOpen?.()
      revealLater(box.current)
    }
  }
  return (
    <div ref={box} className="rounded-[18px] bg-card">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={id}
        className={`flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-left text-base font-semibold text-accent ${FOCUS}`}
      >
        {title}
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id={id} className={`reveal ${open ? 'open' : ''}`}>
        <div className="reveal-inner" inert={!open}>
          <div className="px-4 pb-4">{children}</div>
        </div>
      </div>
    </div>
  )
}
