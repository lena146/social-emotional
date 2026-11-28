import { GUARDIANS } from '../data/mock.ts'
import { CheckIcon, CheckRow, SMALL_PRIMARY, SMALL_SECONDARY } from './parts.tsx'
import ParentPreview, { type PreviewTarget } from './ParentPreview.tsx'

/** 보내기 전 살펴보기 한 줄. ok가 아니면 노란 ! 와 함께 버튼(미리보기에서 보기 · 고치러 가기)이 붙습니다. */
export type ShareCheck = {
  id: string
  ok: boolean
  title: string
  sub: string
  action?: { label: string; onClick: () => void }
  /** 그 자리에서 바로 고치는 버튼. 있으면 action은 옆의 작은 글자 링크로 내려갑니다. */
  fix?: { label: string; onClick: () => void }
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
}

/** 1-4 학부모 눈으로 확인하고 공유: 보내기 전 살펴보기 + 알 수 있는 범위 + 받는 사람 + 오른쪽 휴대폰 미리보기. */
export default function ShareStep({ checks, scope, previewScope, onScope, teacherNote, guardianOn, onGuardian, flash }: Props) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_316px]">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="rounded-summary border border-line bg-card px-5 pt-5 pb-4">
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">보내기 전 살펴보기</h2>
          <ul className="mt-2">
            {checks.map((check) => (
              <li key={check.id} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                {check.ok ? (
                  <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-mint-t text-[#1F6B4C]" aria-label="확인됨">
                    <CheckIcon />
                  </span>
                ) : (
                  <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-butter text-[15px] font-extrabold text-ink" aria-label="살펴볼 것">
                    !
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <b className="block text-[14.5px] leading-[1.5] font-bold text-ink">{check.title}</b>
                  <span className="block text-[13.8px] leading-[1.5] text-muted">{check.sub}</span>
                </div>
                {!check.ok && check.fix ? (
                  <div className="flex shrink-0 items-center gap-3">
                    {check.action ? (
                      <button
                        type="button"
                        className="text-[14.3px] font-semibold text-muted underline underline-offset-2 hover:text-ink"
                        onClick={check.action.onClick}
                      >
                        {check.action.label}
                      </button>
                    ) : null}
                    <button type="button" className={SMALL_PRIMARY} onClick={check.fix.onClick}>
                      {check.fix.label}
                    </button>
                  </div>
                ) : !check.ok && check.action ? (
                  <button type="button" className={SMALL_SECONDARY} onClick={check.action.onClick}>
                    {check.action.label}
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
        <ParentPreview teacherNote={teacherNote} scope={previewScope} flash={flash} />
      </div>
    </div>
  )
}
