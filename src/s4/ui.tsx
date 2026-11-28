import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Bell, ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import PhoneFrame from '../parent/PhoneFrame.tsx'
import { Button, characterUrl } from '../ui/index.ts'
import { PendingLabel } from '../ui/Loading.tsx'
import { NOTICES, TODAY_LABEL } from './v04.ts'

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
  /** 제목 줄 대신 쓸 머리(4-1의 날짜·알림 머리) */
  head?: ReactNode
  footer?: ReactNode
  scrollRef?: React.Ref<HTMLDivElement>
  children: ReactNode
}

/** 위 제목 줄 · 가운데 스크롤 · 아래 버튼. 겹치지 않게 세로로 나눕니다. */
export function Screen({ title, count, onBack, head, footer, scrollRef, children }: ScreenProps) {
  return (
    <div className="flex h-full flex-col">
      {head ?? (
        <header data-reset-tap className="flex h-[54px] shrink-0 touch-manipulation items-center justify-between gap-3 border-b border-line px-[18px]">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={`이전 단계 · 지금 ${title}`}
              className={`-ml-1.5 flex min-h-10 items-center gap-0.5 rounded-full pr-2 text-[15.5px] font-extrabold text-ink ${FOCUS}`}
            >
              <ChevronLeft className="size-[18px]" strokeWidth={2.6} aria-hidden />
              {title}
            </button>
          ) : (
            <h1 className="text-[15.5px] font-extrabold">{title}</h1>
          )}
          {count ? <span className="text-[14.3px] text-muted">{count}</span> : null}
        </header>
      )}
      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto p-4">
        {children}
      </div>
      {footer ? <footer className="shrink-0 border-t border-line bg-paper px-4 pt-[13px] pb-[22px]">{footer}</footer> : null}
    </div>
  )
}

/** 4-1 머리: 캐릭터 동그라미 · 날짜 · 「오늘의 실천」 · 알림 종 */
export function HomeHead() {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !boxRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <header className="relative flex h-[63px] shrink-0 items-center justify-between px-[18px]">
      <div className="flex items-center gap-2.5">
        <span className="grid size-[42px] shrink-0 place-items-center rounded-full bg-lav-t">
          <img src={characterUrl('cast-kongi')} alt="" className="h-[34px] w-auto" />
        </span>
        <div>
          <p className="text-[13.8px] leading-5 text-muted">{TODAY_LABEL}</p>
          <h1 data-reset-tap className="touch-manipulation text-[17px] leading-[27px] font-bold">오늘의 실천</h1>
        </div>
      </div>
      <div ref={boxRef}>
        <button
          type="button"
          aria-label="알림"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={`relative -mr-2 grid size-10 place-items-center rounded-full text-ink ${FOCUS}`}
        >
          <Bell className="size-6" strokeWidth={1.8} aria-hidden />
        </button>
        {open ? (
          <div role="dialog" aria-label="알림" className="absolute top-[56px] right-3 z-20 w-[280px] rounded-2xl border border-line bg-card p-2 shadow-float">
            <p className="px-2.5 pt-1 pb-1.5 text-[13.8px] font-bold text-muted">알림</p>
            <ul>
              {NOTICES.map((notice) => (
                <li key={notice.id}>
                  <Link to={notice.to} className={`block rounded-xl px-2.5 py-2 hover:bg-soft ${FOCUS}`}>
                    <span className="block text-[14px] font-bold">{notice.text}</span>
                    <span className="block text-[13.3px] text-muted">{notice.when}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </header>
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
    <Button block onClick={onClick} disabled={disabled} aria-busy={pending ? true : undefined} className="min-h-11! py-2.5! text-[14.5px]!">
      <PendingLabel pending={Boolean(pending)} label={children} pendingLabel={pending} />
    </Button>
  )
}

/** 작은 회색 머리말 */
export function Label({ children, as: Tag = 'p' }: { children: ReactNode; as?: 'p' | 'h2' | 'h3' | 'label' }) {
  return <Tag className="text-[13.8px] leading-5 font-bold text-muted">{children}</Tag>
}

/** 체크 상자 모양(20px). */
export function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-grid size-5 shrink-0 place-items-center rounded-md border ${on ? 'border-ink bg-ink' : 'border-[#C9C4D4] bg-white'}`}
    >
      {on ? (
        <svg viewBox="0 0 16 16" width="12" height="12">
          <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  )
}
