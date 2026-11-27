import type { ReactNode } from 'react'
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

export default function TeacherChrome({ step, draftReady, onStep, steps = TEACHER_STEPS, children, footer }: Props) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto min-h-screen w-[1280px] bg-paper text-ink">
        <header className="sticky top-0 z-40 flex h-20 items-center justify-between gap-4 border-b border-paper bg-card px-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-point text-sm font-bold text-point-ink">
                이
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">이음</span>
                  <span className="rounded-full bg-step px-2.5 py-0.5 text-sm font-medium text-step-ink">
                    초등 사회정서학습
                  </span>
                </div>
                <p className="text-sm text-muted">성장 관찰 및 가정 연계 리포트</p>
              </div>
            </div>
            <div className="rounded-full bg-soft px-3 py-1.5 text-sm font-semibold">
              {PERIOD.label} · {STUDENT.classLabel}
            </div>
          </div>

          <nav aria-label="진행 단계" className="flex items-center gap-2">
            {steps.map((item, index) => {
              const active = item.id === step
              const open = item.id === 1 || draftReady
              return (
                <span key={item.id} className="flex items-center gap-2">
                  {index > 0 ? <span className="text-sm text-muted">→</span> : null}
                  <button
                    type="button"
                    disabled={!open}
                    onClick={() => {
                      if (open) onStep(item.id as TeacherStep)
                    }}
                    className={`nowrap-label rounded-full px-3 py-1 text-sm font-semibold ${
                      active ? 'bg-step text-step-ink' : 'bg-soft text-muted'
                    } ${open ? '' : 'cursor-default'}`}
                  >
                    {item.id}. {item.label}
                  </button>
                </span>
              )
            })}
          </nav>

          <div className="shrink-0 text-right">
            <p className="text-sm font-bold leading-tight">{STUDENT.classLabel}</p>
            <p className="text-sm text-muted">{STUDENT.teacher}</p>
          </div>
        </header>

        <div className="flex items-start gap-6 px-6 pb-28 pt-6">
          <aside className="sticky top-24 flex min-h-[calc(100vh-8rem)] w-64 shrink-0 flex-col rounded-[24px] bg-card p-5">
            <p className="px-2 text-sm text-muted">학급 리포트 관리</p>
            <p className="mt-1 px-2 text-lg font-bold">학습자 성장 센터</p>
            <nav className="mt-6 space-y-1.5" aria-label="화면 단계">
              {steps.map((item) => {
                const active = item.id === step
                const open = item.id === 1 || draftReady
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!open}
                    onClick={() => {
                      if (open) onStep(item.id as TeacherStep)
                    }}
                    className={`flex w-full items-center rounded-full px-4 py-2.5 text-left text-sm font-semibold ${
                      active ? 'bg-step text-step-ink' : 'text-muted'
                    } ${open ? 'hover:bg-soft' : 'cursor-default'}`}
                  >
                    <span className="nowrap-label">
                      {item.id}. {item.label}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
      {footer}
    </div>
  )
}
