import type { ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'

/**
 * 칩 (디자인 시스템 v2 · 7. 부품).
 * 체크·배지는 글자 뒤에 붙이지 않는다. 문장과 같이 쓸 때는 <ChipRow>로 줄 끝 별도 칸에 둔다.
 */

export const AREA_NAME: Record<AreaId, string> = {
  mind: '마음 건강',
  self: '자기 인식·조절',
  relation: '긍정적 관계',
  community: '건강한 공동체',
}

const AREA_CHIP: Record<AreaId, string> = {
  mind: 'bg-area-mind text-area-mind-ink',
  self: 'bg-area-self text-area-self-ink',
  relation: 'bg-area-relation text-area-relation-ink',
  community: 'bg-area-community text-area-community-ink',
}

const AREA_DOT: Record<AreaId, string> = {
  mind: 'bg-bar-mind',
  self: 'bg-bar-self',
  relation: 'bg-bar-relation',
  community: 'bg-bar-community',
}

const PILL = 'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold leading-5'

type ChipProps =
  | { kind: 'area'; area: AreaId; children?: ReactNode }
  | { kind: 'memo'; children?: ReactNode }
  | { kind: 'ai'; children?: ReactNode }
  | { kind: 'confirmed'; children?: ReactNode }
  | { kind: 'need'; children?: ReactNode }

/** 영역 · 관찰 메모 · ✦ AI 초안 · ✓ 확인 · 시간이 필요한 부분 */
export default function Chip(props: ChipProps) {
  switch (props.kind) {
    case 'area':
      return <span className={`${PILL} ${AREA_CHIP[props.area]}`}>{props.children ?? AREA_NAME[props.area]}</span>
    case 'memo':
      return (
        <span className={`${PILL} border border-dashed border-memo-line bg-memo text-memo-ink`}>{props.children ?? '관찰 메모'}</span>
      )
    case 'ai':
      return (
        <span className={`${PILL} bg-ai text-ai-ink`}>
          <span aria-hidden>✦</span>
          {props.children ?? 'AI 초안'}
        </span>
      )
    case 'confirmed':
      return (
        <span className={`${PILL} bg-action text-on-action`}>
          <span aria-hidden>✓</span>
          {props.children ?? '확인'}
        </span>
      )
    case 'need':
      return <span className={`${PILL} bg-need text-need-ink`}>{props.children ?? '시간이 필요한 부분'}</span>
  }
}

type SourceProps = {
  /** 출처 이름 (예: 모둠 활동). 화면에는 「출처 · 이름」으로 보인다. */
  label: string
  area?: AreaId
  /** 학부모 화면은 「기록 보기」 등 다른 앞말을 쓴다. */
  prefix?: string
  onClick?: () => void
  pressed?: boolean
}

/** 출처 칩: 누르면 원래 기록이 열린다. onClick이 없으면 글자만. */
export function SourceChip({ label, area, prefix = '출처', onClick, pressed }: SourceProps) {
  const inner = (
    <>
      <span aria-hidden className={`size-2 shrink-0 rounded-full ${area ? AREA_DOT[area] : 'bg-muted'}`} />
      {prefix} · {label}
    </>
  )
  const cls =
    'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card px-2.5 py-0.5 text-[12.5px] leading-5 text-muted'
  if (!onClick) return <span className={cls}>{inner}</span>
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`${cls} hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        pressed ? 'border-accent text-ink' : ''
      }`}
    >
      {inner}
    </button>
  )
}

/** 문장 + 줄 끝 칩 칸. 칩이 길어져도 문장 위에 겹치지 않는다. */
export function ChipRow({ children, end, className = '' }: { children: ReactNode; end: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">{end}</div>
    </div>
  )
}
