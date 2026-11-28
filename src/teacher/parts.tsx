import type { ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'
import { AREA_CHARACTER, Character } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { recordLabel, SENTENCE_EXTRA } from './v04.ts'

/** 기록 지도·출처 점 색 (시안 그대로, 영역 면 색보다 한 단계 진함). */
export const AREA_DOT: Record<AreaId, string> = {
  mind: 'bg-[#FF9F7E]',
  self: 'bg-[#A88DF5]',
  relation: 'bg-[#5FC79F]',
  community: 'bg-[#F2C14E]',
}

/** 영역 옅은 면 (1-1 영역 칸 바탕). */
export const AREA_TINT: Record<AreaId, string> = {
  mind: 'bg-area-mind-t',
  self: 'bg-area-self-t',
  relation: 'bg-area-relation-t',
  community: 'bg-area-community-t',
}

/** 영역 칩 면. */
export const AREA_CHIP: Record<AreaId, string> = {
  mind: 'bg-area-mind',
  self: 'bg-area-self',
  relation: 'bg-area-relation',
  community: 'bg-area-community',
}

export const AREA_ORDER: AreaId[] = ['mind', 'self', 'relation', 'community']

/** 작은 버튼 (시안 v0.4 .btn-s: 14.3px 굵게). */
const SMALL =
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 py-[7px] text-[14.3px] leading-5 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45'
export const SMALL_PRIMARY = `${SMALL} bg-action text-on-action enabled:hover:bg-action/90`
export const SMALL_SECONDARY = `${SMALL} border-[1.5px] border-line-strong bg-card text-ink enabled:hover:bg-soft`

/** 체크 표시 (16px 안 굵은 선). */
export function CheckIcon({ size = 14, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={`shrink-0 ${className}`}>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 네모 체크칸 + 글. 실제 입력은 화면 읽기·키보드용으로 숨겨 둡니다. */
export function CheckRow({
  checked,
  onChange,
  children,
  sub,
}: {
  checked: boolean
  onChange: () => void
  children: ReactNode
  /** 이름 아래 작은 줄 (기록 종류 · 날짜) */
  sub?: ReactNode
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[15px] text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`mt-[3px] grid size-5 shrink-0 place-items-center rounded-[6px] border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
          checked ? 'border-ink bg-ink text-white' : 'border-[#C9C4D4] bg-white'
        }`}
      >
        {checked ? <CheckIcon size={12} /> : null}
      </span>
      <span className="min-w-0 leading-[1.6]">
        {children}
        {sub ? <span className="block text-[13.8px] leading-[1.55] text-muted">{sub}</span> : null}
      </span>
    </label>
  )
}

/** 영역 카드 머리: 캐릭터 + 영역 이름 + 건수 + 오른쪽 끝(배지). */
export function AreaHead({ area, meta, end, size = 'md' }: { area: AreaId; meta?: ReactNode; end?: ReactNode; size?: 'md' | 'sm' }) {
  return (
    <div className="flex items-center gap-2">
      <Character name={AREA_CHARACTER[area]} size="xs" decorative className={size === 'sm' ? 'h-[30px]!' : ''} />
      <b className={`${size === 'sm' ? 'text-[15px]' : 'text-[17px]'} font-bold whitespace-nowrap text-ink`}>{AREA_NAME[area]}</b>
      {meta ? <span className="text-[14.3px] whitespace-nowrap text-muted">{meta}</span> : null}
      {end ? <span className="ml-auto shrink-0">{end}</span> : null}
    </div>
  )
}

/** 확인 상태 배지 (확인함 = mint, 확인 전·확인 중 = 옅은 회색). */
export function StatusBadge({ state }: { state: 'done' | 'todo' | 'doing' }) {
  if (state === 'done') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-confirm px-3 py-[3px] text-[13.8px] leading-5 font-bold whitespace-nowrap text-ink">
        <CheckIcon size={12} />
        확인함
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full bg-soft px-3 py-[3px] text-[13.8px] leading-5 font-bold whitespace-nowrap text-ink">
      {state === 'doing' ? '확인 중' : '확인 전'}
    </span>
  )
}

/** 머리 아래 숫자 칩 (「선택한 기록 10 / 11건」). */
export function StatChip({ label, value, tone = 'plain' }: { label: string; value: ReactNode; tone?: 'plain' | 'warn' | 'ok' }) {
  const toneClass =
    tone === 'warn' ? 'border-[#F2C14E] bg-[#FFFCF0]' : tone === 'ok' ? 'border-confirm bg-mint-t' : 'border-line bg-card'
  return (
    <div className={`rounded-[14px] border px-4 py-2 text-[14.3px] whitespace-nowrap text-muted ${toneClass}`}>
      {label} <b className="text-[15px] font-extrabold text-ink">{value}</b>
    </div>
  )
}

/** 출처 칩 (「학생 작품 · 10/2」). 누르면 출처 확인 화면에서 그 문장이 열립니다. */
export function SourceChips({
  sentenceId,
  recordIds,
  onOpen,
}: {
  sentenceId: string
  recordIds: string[]
  onOpen?: (sentenceId: string) => void
}) {
  const extra = SENTENCE_EXTRA[sentenceId]
  const chip = 'inline-flex items-center rounded-full bg-soft px-2.5 py-[2px] text-[11.5px] leading-[18px] font-semibold whitespace-nowrap text-ink'
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {recordIds.map((id) =>
        onOpen ? (
          <button
            key={id}
            type="button"
            onClick={() => onOpen(sentenceId)}
            aria-label={`출처 ${recordLabel(id)} 열기`}
            className={`${chip} hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent`}
          >
            {recordLabel(id)}
          </button>
        ) : (
          <span key={id} className={chip}>
            {recordLabel(id)}
          </span>
        ),
      )}
      {extra ? <span className={chip}>{extra}</span> : null}
    </div>
  )
}

/**
 * 초안 문장 한 줄 (1-2 · 1-3).
 * - 확인 전: 문장 + [적용] [수정 ›] + 아래 출처 칩
 * - 적용됨: 옅은 mint 면 + 「✓ 적용됨」
 */
export function SentenceRow({
  sentenceId,
  text,
  recordIds,
  applied,
  onApply,
  onEdit,
  onOpenSource,
}: {
  sentenceId: string
  text: string
  recordIds: string[]
  applied: boolean
  onApply: () => void
  onEdit: () => void
  onOpenSource?: (sentenceId: string) => void
}) {
  if (applied) {
    return (
      <div className="rounded-input bg-mint-t px-4 py-3 text-[14px] text-ink">
        <div className="flex items-start gap-3">
          <span className="min-w-0 flex-1 leading-[1.6]">{text}</span>
          <span className="flex shrink-0 items-center gap-1 pt-px text-[14.3px] font-bold text-[#1F6B4C]">
            <CheckIcon />
            적용됨
          </span>
        </div>
        <SourceChips sentenceId={sentenceId} recordIds={recordIds} onOpen={onOpenSource} />
      </div>
    )
  }
  return (
    <div className="rounded-input border border-line px-4 py-3 text-[14px] text-ink">
      <div className="flex items-start gap-3">
        <span className="min-w-0 flex-1 pr-2 leading-[1.6]">{text}</span>
        <button type="button" onClick={onApply} aria-label={`적용: ${text}`} className={SMALL_PRIMARY}>
          적용
        </button>
        <button type="button" onClick={onEdit} aria-label={`수정: ${text}`} className={SMALL_SECONDARY}>
          수정 ›
        </button>
      </div>
      <SourceChips sentenceId={sentenceId} recordIds={recordIds} onOpen={onOpenSource} />
    </div>
  )
}

/** 단계 머리: 제목 + 안내 한 줄 + 오른쪽 주 버튼 (시안 .head). */
export function StepHead({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-ink md:text-[28px]">{title}</h1>
        <p className="mt-1.5 text-[14.5px] text-muted">{sub}</p>
      </div>
      {action ? <div className="hidden shrink-0 md:block">{action}</div> : null}
    </div>
  )
}

/** 5초 동안 보이는 「되돌리기」 알림 (화면 아래 가운데). */
export function UndoToast({ message, onUndo }: { message: string; onUndo: () => void }) {
  return (
    <div
      role="status"
      className="step-in fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full bg-ink py-2.5 pr-2.5 pl-5 text-[14.3px] text-white shadow-float xl:left-[calc(50%+116px)]"
    >
      <span className="whitespace-nowrap">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="rounded-full bg-butter px-3.5 py-1 text-[14.3px] font-bold whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-butter"
      >
        되돌리기
      </button>
    </div>
  )
}
