import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { GUARDIANS } from '../data/mock.ts'
import { CheckIcon, CheckRow, SMALL_PRIMARY } from './parts.tsx'
import ParentPreview, { type PreviewState, type PreviewTarget } from './ParentPreview.tsx'

/**
 * 보내기 전 살펴보기 한 줄. ok가 아니면 노란 ! 와 함께
 * 「무엇이 어떻게 바뀌는지」(change) 와 그 자리에서 바로 고치는 버튼(fix)이 붙습니다.
 * 누르면 같은 상태(2·3단계와 공유)를 바꾸므로 줄이 초록 체크로 바뀝니다. 이전 단계로 가지 않습니다.
 */
export type ShareCheck = {
  id: string
  ok: boolean
  title: string
  sub: string
  /** 바뀌기 전 → 바뀐 뒤. 고치기 전 줄에만 보입니다. */
  change?: { label: string; from: ReactNode; to: ReactNode; strike?: boolean }
  fix?: { label: string; onClick: () => void }
  /** 작은 글자 링크(미리보기에서 보기 등). 주 동작이 아닙니다. */
  link?: { label: string; onClick: () => void }
}

type Props = {
  checks: ShareCheck[]
  scope: string
  /** 미리보기에 비출 범위 문구 (교사가 고치지 않았으면 학부모 화면 기본 문구). */
  previewScope: string
  onScope: (text: string) => void
  teacherNote: string
  guardianOn: Record<string, boolean>
  onGuardian: (id: string, on: boolean) => void
  flash: { target: PreviewTarget; nonce: number } | null
  /** 미리보기에 비출 지금 상태(영역 확인·표현·이름 가리기). */
  preview: PreviewState
}

/** 1-4 학부모 눈으로 확인하고 공유: 보내기 전 살펴보기 + 알 수 있는 범위 + 받는 사람 + 오른쪽 휴대폰 미리보기. */
export default function ShareStep({ checks, scope, previewScope, onScope, teacherNote, guardianOn, onGuardian, flash, preview }: Props) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_316px]">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="rounded-summary border border-line bg-card px-5 pt-5 pb-4">
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">보내기 전 살펴보기</h2>
          <ul className="mt-2">
            {checks.map((check) => (
              <li key={check.id} className="flex items-start gap-3 border-b border-line py-3 last:border-b-0" data-check={check.id} data-ok={check.ok}>
                {check.ok ? (
                  <span className="mt-px grid size-[26px] shrink-0 place-items-center rounded-full bg-mint-t text-[#1F6B4C]" aria-label="확인됨">
                    <CheckIcon />
                  </span>
                ) : (
                  <span className="mt-px grid size-[26px] shrink-0 place-items-center rounded-full bg-butter text-[15px] font-extrabold text-ink" aria-label="살펴볼 것">
                    !
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <b className="block text-[14.5px] leading-[1.5] font-bold text-ink">{check.title}</b>
                  <span className="block text-[13.8px] leading-[1.5] text-muted">
                    {check.sub}
                    {!check.ok && check.link ? (
                      <>
                        {' · '}
                        <button
                          type="button"
                          className="font-semibold text-muted underline underline-offset-2 hover:text-ink"
                          onClick={check.link.onClick}
                        >
                          {check.link.label}
                        </button>
                      </>
                    ) : null}
                  </span>
                  {!check.ok && check.change ? (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-input bg-[#FBF8F1] px-3 py-2 text-[14px] leading-[1.55]">
                      <span className="shrink-0 text-[13.8px] font-bold text-muted">{check.change.label}</span>
                      <span className={check.change.strike ? 'text-muted line-through decoration-muted/70' : 'text-muted'}>{check.change.from}</span>
                      <ArrowRight className="size-4 shrink-0 text-muted" aria-label="바뀜" />
                      <span className="font-semibold text-ink">{check.change.to}</span>
                    </div>
                  ) : null}
                </div>
                {!check.ok && check.fix ? (
                  <button type="button" className={`${SMALL_PRIMARY} mt-px`} onClick={check.fix.onClick}>
                    {check.fix.label}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-summary border border-line bg-card px-5 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">이 리포트로 알 수 있는 범위</h2>
            <span className="text-[14.3px] text-muted">리포트 맨 아래에 실려요 · 고칠 수 있어요</span>
          </div>
          <textarea
            value={scope}
            onChange={(event) => onScope(event.target.value)}
            rows={2}
            aria-label="이 리포트로 알 수 있는 범위"
            className="mt-3 block min-h-[66px] w-full resize-none rounded-input border border-line bg-[#FBF8F1] px-3.5 py-2.5 text-[14px] leading-[1.65] text-ink [field-sizing:content] focus:border-ink focus:outline-none"
          />
        </section>

        <section className="flex flex-wrap items-center gap-x-[22px] gap-y-2 rounded-summary border border-line bg-card px-5 py-4">
          <h2 className="text-[15px] font-bold text-ink">받는 사람</h2>
          {GUARDIANS.map((guardian) => (
            <CheckRow key={guardian.id} checked={guardianOn[guardian.id] === true} onChange={() => onGuardian(guardian.id, !guardianOn[guardian.id])}>
              {guardian.label}
            </CheckRow>
          ))}
        </section>
      </div>

      <div className="max-xl:mx-auto">
        <ParentPreview teacherNote={teacherNote} scope={previewScope} flash={flash} {...preview} />
      </div>
    </div>
  )
}
