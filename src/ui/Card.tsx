import type { HTMLAttributes, ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'
import Character, { AREA_CHARACTER, CHARACTER_LABEL, type CharacterName } from './Character.tsx'
import { AREA_NAME } from './Chip.tsx'

/**
 * 카드 (디자인 시스템 v2 · 7. 부품).
 * 기본은 테두리만, 그림자 없음. 모서리 20, 안 여백 20.
 */
type Tone = 'default' | 'paper' | 'summary' | 'unknown'

const TONE: Record<Tone, string> = {
  default: 'rounded-card border border-line bg-card',
  paper: 'rounded-card bg-paper',
  /** 요약 카드: 화면에 하나. */
  summary: 'rounded-summary bg-action text-on-action',
  /** 「알기 어려운 것」: 점선 테두리 + 보조 글자. */
  unknown: 'rounded-card border border-dashed border-memo-line bg-card text-muted',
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
  className?: string
}

/** 캐릭터 + 글자 이름 카드. 캐릭터는 왼쪽, 글자와 겹치지 않는다. 강점 카드의 기본형. */
export function CharacterCard({ character, title, children, end, size = 'xs', className = '' }: CharacterCardProps) {
  return (
    <Card className={`flex items-center gap-4 ${className}`}>
      <Character name={character} size={size} decorative />
      <div className="min-w-0 flex-1">
        <div className="text-[17px] leading-6 font-bold text-ink">{title}</div>
        {children ? <div className="mt-1 text-[13px] leading-5 font-medium text-muted">{children}</div> : null}
      </div>
      {end ? <div className="flex shrink-0 items-center gap-1.5">{end}</div> : null}
    </Card>
  )
}

/** 영역 카드: 영역 캐릭터 + 영역 이름. */
export function AreaCard({ area, children, end, className }: { area: AreaId; children?: ReactNode; end?: ReactNode; className?: string }) {
  return (
    <CharacterCard character={AREA_CHARACTER[area]} title={AREA_NAME[area]} end={end} className={className}>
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
