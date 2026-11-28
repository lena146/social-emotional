import type { HTMLAttributes, ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'
import Character, { AREA_CHARACTER, CHARACTER_LABEL, type CharacterName } from './Character.tsx'
import { AREA_NAME } from './Chip.tsx'

/**
 * 카드 (디자인 시스템 v2 · 7. 부품). 모서리 18, 안 여백 20.
 * - default: 정보 카드. 1px 연한 선, 그림자 없음.
 * - pick: 지금 고른 것 / 화면에서 가장 중요한 카드 하나만. 1.5px ink 선 + 아주 옅은 그림자.
 * - summary: 요약 카드(lav-t 면, 선 없음). 화면에 하나.
 * - need: 「시간이 필요한 부분」(sky-t 면 + 1px 선).
 * - unknown: 「알기 어려운 것」(lav-t 면 + 1.5px 점선).
 * - area-*: 영역 카드 바탕(옅은 면).
 * - float: 떠 있는 패널(출처 패널, AI 대화창). 그림자는 여기에만.
 */
type Tone =
  | 'default'
  | 'pick'
  | 'summary'
  | 'need'
  | 'unknown'
  | 'float'
  | 'area-mind'
  | 'area-self'
  | 'area-relation'
  | 'area-community'

const TONE: Record<Tone, string> = {
  default: 'rounded-card border border-line bg-card',
  pick: 'rounded-card border-[1.5px] border-ink bg-card shadow-pick',
  summary: 'rounded-summary bg-lav-t',
  need: 'rounded-card border border-line bg-need',
  unknown: 'rounded-card border-[1.5px] border-dashed border-line-strong bg-lav-t',
  float: 'rounded-summary border border-line bg-card shadow-float',
  'area-mind': 'rounded-card bg-area-mind-t',
  'area-self': 'rounded-card bg-area-self-t',
  'area-relation': 'rounded-card bg-area-relation-t',
  'area-community': 'rounded-card bg-area-community-t',
}

type CardProps = HTMLAttributes<HTMLDivElement> & { tone?: Tone; pad?: boolean }

export default function Card({ tone = 'default', pad = true, className = '', ...rest }: CardProps) {
  return <div className={`${TONE[tone]} ${pad ? 'p-5' : ''} ${className}`} {...rest} />
}

type CharacterCardProps = {
  character: CharacterName
  title: ReactNode
  children?: ReactNode
  /** 줄 끝 별도 칸(칩·버튼). */
  end?: ReactNode
  size?: 'xs' | 'md'
  tone?: Tone
  className?: string
}

/** 캐릭터 + 글자 이름 카드. 캐릭터는 왼쪽, 글자와 겹치지 않는다. 강점 카드의 기본형. */
export function CharacterCard({ character, title, children, end, size = 'xs', tone = 'default', className = '' }: CharacterCardProps) {
  return (
    <Card tone={tone} className={`flex items-center gap-4 ${className}`}>
      <Character name={character} size={size} decorative />
      <div className="min-w-0 flex-1">
        <div className="text-[17px] leading-6 font-extrabold text-ink">{title}</div>
        {children ? <div className="mt-1 text-[13px] leading-5 font-medium text-muted">{children}</div> : null}
      </div>
      {end ? <div className="flex shrink-0 items-center gap-1.5">{end}</div> : null}
    </Card>
  )
}

/** 영역 카드: 영역 캐릭터 + 영역 이름. */
export function AreaCard({ area, children, end, className }: { area: AreaId; children?: ReactNode; end?: ReactNode; className?: string }) {
  return (
    <CharacterCard character={AREA_CHARACTER[area]} title={AREA_NAME[area]} end={end} tone={`area-${area}`} className={className}>
      {children}
    </CharacterCard>
  )
}

/** 강점 카드: 강점 캐릭터 + 강점 이름 + 근거 문장. */
export function StrengthCard({
  strength,
  children,
  end,
  className,
}: {
  strength: Extract<CharacterName, `str-${string}`>
  children?: ReactNode
  end?: ReactNode
  className?: string
}) {
  return (
    <CharacterCard character={strength} title={CHARACTER_LABEL[strength]} end={end} className={className}>
      {children}
    </CharacterCard>
  )
}
