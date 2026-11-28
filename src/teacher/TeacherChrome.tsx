import { useRef, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { TEACHER_MENU } from '../app/nav.ts'
import { PERIOD, STUDENT } from '../data/mock.ts'
import { Character } from '../ui/index.ts'

export const TEACHER_STEPS = [
  { id: 1, label: '기록 선택' },
  { id: 2, label: '리포트 초안' },
  { id: 3, label: '출처 확인·수정' },
  { id: 4, label: '공유' },
] as const

export type TeacherStep = 1 | 2 | 3 | 4

export type ChromeStep = { id: number; label: string }

type Props = {
  step: number
  /** false면 1단계만 누를 수 있습니다. */
  draftReady: boolean
  onStep: (step: TeacherStep) => void
  /** 기본값은 S1의 4단계. 다른 과업은 자기 단계 목록을 넘깁니다. */
  steps?: readonly ChromeStep[]
  /** 왼쪽 메뉴 위 작은 줄(예: 「하람 · 10월 리포트」). */
  context?: ReactNode
  children: ReactNode
  footer: ReactNode
}

/**
 * 교사 화면 틀.
 * - 1280px 이상(xl): 왼쪽 사이드바에 단계 목록.
 * - 1024~1279px(lg): 사이드바를 접고 단계 목록을 머리줄 가운데에.
 * - 1023px 이하: 머리줄 아래에 단계 한 줄(넘치면 그 줄만 가로로 밀림). 머리줄은 붙어 따라오지 않습니다.
 */
export default function TeacherChrome({ step, draftReady, onStep, steps = TEACHER_STEPS, context, children, footer }: Props) {
  const { pathname } = useLocation()
  const logoTaps = useRef<number[]>([])
  const menu =(variant: 'side' | 'row') => (
    <nav aria-label="메뉴" className={variant === 'side' ? 'flex flex-col gap-1' : 'flex gap-1 overflow-x-auto'}>
      {TEACHER_MENU.map((item) => {
        const on = pathname === item.to
        return (
          <NavLink
            key={item.to}
            to={item.to}
            aria-current={on ? 'page' : undefined}
            className={`rounded-xl text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter ${
              variant === 'side' ? 'px-3.5 py-2.5' : 'shrink-0 px-3 py-1.5 text-sm'
            } ${on ? 'bg-white/12 font-extrabold text-white' : 'font-semibold text-white/70 hover:bg-white/8 hover:text-white'}`}
          >
            {item.label}
          </NavLink>
        )
      })}
    </nav>
  )

  const nav = (variant: 'side' | 'row') => (
    <nav className={variant === 'side' ? 'flex flex-col gap-1' : 'flex gap-1 overflow-x-auto'} aria-label="화면 단계">
      {steps.map((item) => {
        const active = item.id === step
        const done = item.id < step
        const open = item.id === 1 || draftReady
        return (
          <button
            key={item.id}
            type="button"
            disabled={!open}
            aria-current={active ? 'step' : undefined}
            onClick={() => {
              if (open) onStep(item.id as TeacherStep)
            }}
            className={`flex items-center gap-2 rounded-full text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter ${
              variant === 'side' ? 'w-full px-3.5 py-2' : 'shrink-0 px-3 py-1.5'
            } ${active ? 'bg-butter font-bold text-ink' : open ? 'text-white/75 hover:bg-white/10' : 'cursor-default text-white/40'}`}
          >
            <span className="nowrap-label">
              {item.id}
              <span className={variant === 'row' && !active ? 'max-sm:sr-only' : ''}>. {item.label}</span>
            </span>
            {done && variant === 'side' ? (
              <span aria-label="완료" className="mt-[-3px] ml-auto h-[5px] w-[10px] shrink-0 -rotate-45 border-b-2 border-l-2 border-current" />
            ) : null}
          </button>
        )
      })}
    </nav>
  )

  // 넓은 화면 왼쪽 메뉴: 펼쳐지는 하위 메뉴(메뉴 > 단계)로 깊이가 보이게.
  const [openMenus, setOpenMenus] = useState<string[]>(() => [pathname])
  const toggle = (to: string) =>
    setOpenMenus((list) => (list.includes(to) ? list.filter((x) => x !== to) : [...list, to]))
  const tree = (
    <nav aria-label="메뉴" className="flex flex-col gap-1">
      {TEACHER_MENU.map((item) => {
        const current = pathname === item.to
        const expanded = openMenus.includes(item.to)
        return (
          <div key={item.to}>
            <div
              className={`flex items-center rounded-xl ${current ? 'bg-white/12' : 'hover:bg-white/8'}`}
            >
              <NavLink
                to={item.to}
                aria-current={current ? 'page' : undefined}
                onClick={() => setOpenMenus((list) => (list.includes(item.to) ? list : [...list, item.to]))}
                className={`min-w-0 flex-1 px-3.5 py-2.5 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter ${
                  current ? 'font-extrabold text-white' : 'font-semibold text-white/75 hover:text-white'
                }`}
              >
                {item.label}
              </NavLink>
              <button
                type="button"
                aria-expanded={expanded}
                aria-label={`${item.label} 단계 ${expanded ? '접기' : '펼치기'}`}
                onClick={() => toggle(item.to)}
                className="mr-1.5 grid size-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-butter"
              >
                <ChevronDown className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            </div>
            {expanded ? (
              <div className="mt-1 mb-2 ml-[22px] border-l border-white/15 pl-2.5">
                {current ? (
                  <>
                    <p className="px-2 pt-1 pb-1.5 text-[13.3px] text-white/60">{context ?? `${STUDENT.name} · ${PERIOD.label}`}</p>
                    {nav('side')}
                  </>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {item.steps.map((label, i) => (
                      <NavLink
                        key={label}
                        to={item.to}
                        className="rounded-full px-3.5 py-2 text-sm text-white/55 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-butter"
                      >
                        {i + 1}. {label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )
      })}
    </nav>
  )

  // 숨은 초기화(검수용): 「이음」 로고를 3초 안에 5번 누르면 main.tsx의 ?reset 처리로 진행 내용을 지우고 처음 화면으로.
  const onLogoTap = () => {
    const now = Date.now()
    logoTaps.current = [...logoTaps.current.filter((t) => now - t < 3000), now]
    if (logoTaps.current.length >= 5) {
      logoTaps.current = []
      window.location.assign('/?reset')
    }
  }
  const logo = (
    <div className="flex items-center gap-2.5 select-none" onClick={onLogoTap}>
      <Character name="cast-mongi" size="xs" decorative />
      <span className="text-lg font-extrabold">이음</span>
    </div>
  )

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-ink">
      {/* 넓은 화면: 진한 왼쪽 메뉴 */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] flex-col gap-1.5 bg-ink px-4 py-6 text-white xl:flex">
        <div className="px-2 pb-4">{logo}</div>
        {tree}
        <div className="mt-auto px-2 text-[13.3px] text-white/60">{STUDENT.classLabel} 담임교사</div>
      </aside>

      {/* 좁은 화면: 위쪽 진한 줄 */}
      <header className="bg-ink text-white xl:hidden">
        <div className="flex h-14 items-center justify-between gap-4 px-4 md:px-6">
          {logo}
          <div className="hidden min-w-0 lg:block">{nav('row')}</div>
          <div className="hidden md:block">{menu('row')}</div>
        </div>
        <div className="border-t border-white/10 px-3 py-2 md:hidden">{menu('row')}</div>
        <div className="border-t border-white/10 px-3 py-2 md:px-5 lg:hidden">{nav('row')}</div>
      </header>

      <main className="min-w-0 px-4 pt-6 pb-40 md:px-8 lg:pb-28 xl:ml-[232px] xl:px-10 xl:pt-8">
        <div className="mx-auto max-w-[1128px]">{children}</div>
      </main>
      {footer}
    </div>
  )
}

/** 화면 아래 고정 바. 폭은 화면(최대 1280px)에 맞추고, 좁으면 안내 문구가 버튼 위 줄로 내려갑니다. */
export function ChromeFooter({ note, children }: { note?: ReactNode; children: ReactNode }) {
  return (
    <footer className="fixed right-0 bottom-0 left-0 z-30 flex flex-col gap-2 border-t border-line bg-white px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-8 md:py-3.5 xl:left-[232px] xl:px-10">
      {note ? (
        <p className="min-w-0 text-sm text-muted md:text-base" role="status">
          {note}
        </p>
      ) : (
        <span />
      )}
      <div className="flex shrink-0 items-center justify-end gap-2 md:gap-3">{children}</div>
    </footer>
  )
}

export function ChromePrimary({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="nowrap-label rounded-full bg-action px-5 py-3 text-[15px] font-bold text-on-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 md:px-6"
    >
      {children}
    </button>
  )
}

export function ChromeSecondary({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="nowrap-label rounded-full border border-line-strong px-4 py-2.5 text-[15px] font-semibold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent md:px-5"
    >
      {children}
    </button>
  )
}
