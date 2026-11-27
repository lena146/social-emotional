import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PERIOD, STUDENT } from '../data/mock.ts'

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
  children: ReactNode
  footer: ReactNode
}

/**
 * 교사 화면 틀.
 * - 1280px 이상(xl): 왼쪽 사이드바에 단계 목록.
 * - 1024~1279px(lg): 사이드바를 접고 단계 목록을 머리줄 가운데에.
 * - 1023px 이하: 머리줄 아래에 단계 한 줄(넘치면 그 줄만 가로로 밀림). 머리줄은 붙어 따라오지 않습니다.
 */
export default function TeacherChrome({ step, draftReady, onStep, steps = TEACHER_STEPS, children, footer }: Props) {
  const nav = (variant: 'side' | 'row') => (
    <nav
      className={variant === 'side' ? 'mt-6 space-y-1.5' : 'flex gap-1 overflow-x-auto'}
      aria-label="화면 단계"
    >
      {steps.map((item) => {
        const active = item.id === step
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
            className={`flex items-center rounded-full text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${
              variant === 'side' ? 'w-full px-4 py-2.5' : 'shrink-0 px-3 py-1.5'
            } ${active ? 'bg-step text-step-ink' : open ? 'text-muted' : 'text-muted opacity-50'} ${
              open ? 'hover:bg-soft' : 'cursor-default'
            }`}
          >
            <span className="nowrap-label">
              {item.id}
              <span className={variant === 'row' && !active ? 'max-sm:sr-only' : ''}>. {item.label}</span>
            </span>
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen overflow-x-clip bg-paper">
      <div className="mx-auto min-h-screen w-full max-w-[1280px] bg-paper text-ink">
        <header className="z-40 border-b border-paper bg-card lg:sticky lg:top-0">
          <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6 lg:h-20">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-point text-sm font-bold text-point-ink">
                  이
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold">이음</span>
                    <span className="hidden rounded-full bg-step px-2.5 py-0.5 text-sm font-medium text-step-ink xl:inline">
                      초등 사회정서학습
                    </span>
                  </div>
                  <p className="hidden text-sm text-muted xl:block">성장 관찰 및 가정 연계 리포트</p>
                </div>
              </div>
              <div className="hidden rounded-full bg-soft px-3 py-1.5 text-sm font-semibold sm:block">
                {PERIOD.label} · {STUDENT.classLabel}
              </div>
            </div>

            <div className="hidden min-w-0 lg:block xl:hidden">{nav('row')}</div>

            <div className="flex shrink-0 items-center gap-4">
              <div className="hidden text-right xl:block">
                <p className="text-sm font-bold leading-tight">{STUDENT.classLabel}</p>
                <p className="text-sm text-muted">{STUDENT.teacher}</p>
              </div>
              <Link to="/" className="text-sm font-semibold text-muted hover:text-ink xl:hidden">
                처음으로
              </Link>
            </div>
          </div>
          <div className="border-t border-paper px-3 py-2 md:px-5 lg:hidden">{nav('row')}</div>
        </header>

        <div className="flex items-start gap-6 px-4 pt-6 pb-40 md:px-6 lg:pb-28">
          <aside className="sticky top-24 hidden min-h-[calc(100vh-8rem)] w-64 shrink-0 flex-col rounded-[24px] bg-card p-5 xl:flex">
            <p className="px-2 text-sm text-muted">학급 리포트 관리</p>
            <p className="mt-1 px-2 text-lg font-bold">학습자 성장 센터</p>
            {nav('side')}
            <Link to="/" className="mt-auto px-4 pt-6 text-sm font-semibold text-muted hover:text-ink">
              처음으로
            </Link>
          </aside>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
      {footer}
    </div>
  )
}

/** 화면 아래 고정 바. 폭은 화면(최대 1280px)에 맞추고, 좁으면 안내 문구가 버튼 위 줄로 내려갑니다. */
export function ChromeFooter({ note, children }: { note?: ReactNode; children: ReactNode }) {
  return (
    <footer className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[1280px] -translate-x-1/2 flex-col gap-2 border-t border-paper bg-card px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-8 md:py-4">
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
      className="nowrap-label rounded-full bg-action px-5 py-3 text-base font-bold text-on-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 md:px-6"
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
      className="nowrap-label rounded-full px-4 py-2.5 text-base font-semibold text-muted hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent md:px-5"
    >
      {children}
    </button>
  )
}
