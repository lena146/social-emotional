import type { ReactNode } from 'react'
import type { AreaId, SelRecord } from '../data/mock.ts'
import { AREA_CHARACTER, Character, Chip } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'

/** 기록 지도·출처 점 색 (시안 v0.3 그대로, 영역 면 색보다 한 단계 진함). */
export const AREA_DOT: Record<AreaId, string> = {
  mind: 'bg-[#FF9F7E]',
  self: 'bg-[#A88DF5]',
  relation: 'bg-[#5FC79F]',
  community: 'bg-[#F2C14E]',
}

export const AREA_ORDER: AreaId[] = ['mind', 'self', 'relation', 'community']

/** 체크 표시 (16px 안 굵은 선). */
export function CheckIcon({ size = 14, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={`shrink-0 ${className}`}>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 네모 체크칸 + 글. 실제 입력은 화면 읽기·키보드용으로 숨겨 둡니다. */
export function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-ink">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`grid size-5 shrink-0 place-items-center rounded-[6px] border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
          checked ? 'border-ink bg-ink text-white' : 'border-[#C9C4D4] bg-white'
        }`}
      >
        {checked ? <CheckIcon size={12} /> : null}
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  )
}

/** 영역 카드 머리: 캐릭터 + 영역 이름 + 오른쪽 작은 글. */
export function AreaHead({ area, end }: { area: AreaId; end?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <Character name={AREA_CHARACTER[area]} size="xs" decorative />
      <b className="text-base font-bold text-ink">{AREA_NAME[area]}</b>
      {end ? <span className="ml-auto text-[13px] text-muted">{end}</span> : null}
    </div>
  )
}

/** 기록 종류 칩: 관찰 메모는 메모 칩, 나머지는 영역 칩. */
export function RecordChip({ record }: { record: SelRecord }) {
  return record.type === '관찰 메모' ? <Chip kind="memo" /> : <Chip kind="area" area={record.area} />
}

/** 문장 줄 끝 작은 버튼 (시안 .btn-s: 13px, 위아래 6 · 좌우 14). */
const ROW_BTN =
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] leading-5 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/**
 * 초안 문장 한 줄 (고민 1-A).
 * - 확인 전: 문장 + [적용] [수정 ›]
 * - 적용됨: 옅은 mint 면 + 「적용됨」
 * 문장 칸 오른쪽에 여백을 두어 버튼과 붙지 않게 합니다.
 */
export function SentenceRow({
  text,
  applied,
  onApply,
  onEdit,
}: {
  text: string
  applied: boolean
  onApply: () => void
  onEdit: () => void
}) {
  if (applied) {
    return (
      <div className="flex items-center gap-2 rounded-input bg-mint-t px-3 py-2.5 text-sm text-ink">
        <span className="min-w-0 flex-1 pr-7">{text}</span>
        <span className="flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#1F6B4C]">
          <CheckIcon />
          적용됨
        </span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-2 rounded-input border border-line py-2 pr-2 pl-3 text-sm text-ink">
      <span className="min-w-0 flex-1 pr-5">{text}</span>
      <button type="button" onClick={onApply} aria-label={`적용: ${text}`} className={`${ROW_BTN} bg-action text-on-action hover:bg-action/90`}>
        적용
      </button>
      <button type="button" onClick={onEdit} aria-label={`수정: ${text}`} className={`${ROW_BTN} border-[1.5px] border-line-strong bg-card text-ink hover:bg-soft`}>
        수정 ›
      </button>
    </div>
  )
}

/** 단계 머리: 제목 + 안내 한 줄 + 오른쪽 주 버튼 (시안 .head). */
export function StepHead({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-ink md:text-[28px]">{title}</h1>
        <p className="mt-1.5 text-[14.5px] text-muted">{sub}</p>
      </div>
      {action ? <div className="hidden shrink-0 md:block">{action}</div> : null}
    </div>
  )
}
