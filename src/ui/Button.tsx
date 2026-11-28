import type { ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * 버튼 (디자인 시스템 v2 · 7. 부품).
 * - primary: ink 주 버튼. 한 화면에 하나. 그림자 없음.
 * - secondary: 흰 바탕 + 1.5px 옅은 테두리 (이전, 수정 › 등).
 * - pick: butter 버튼 (선택·추천을 누를 때).
 * - 입력이 비면 disabled로 흐리게 보인다.
 */
type Variant = 'primary' | 'secondary' | 'pick'
type Size = 'md' | 'sm'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:cursor-not-allowed disabled:opacity-40'

const VARIANT: Record<Variant, string> = {
  primary: 'bg-action text-on-action enabled:hover:bg-action/90',
  secondary: 'border-[1.5px] border-line-strong bg-card text-ink enabled:hover:bg-soft',
  pick: 'bg-pick text-ink enabled:hover:bg-pick/80',
}

const SIZE: Record<Size, string> = {
  md: 'min-h-12 px-[22px] py-[11px] text-[15px]',
  sm: 'min-h-9 px-4 py-1.5 text-[13px]',
}

export function buttonClass({ variant = 'primary', size = 'md', block = false }: { variant?: Variant; size?: Size; block?: boolean } = {}) {
  return `${BASE} ${VARIANT[variant]} ${SIZE[size]} ${block ? 'w-full' : ''}`
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  /** 폰 맨 아래 주 버튼처럼 가로를 꽉 채울 때. */
  block?: boolean
  /** 앞에 붙는 아이콘(lucide 20px 권장). */
  icon?: ReactNode
}

export default function Button({ variant, size, block, icon, className = '', type = 'button', children, ...rest }: Props) {
  return (
    <button type={type} className={`${buttonClass({ variant, size, block })} ${className}`} {...rest}>
      {icon}
      {children}
    </button>
  )
}
