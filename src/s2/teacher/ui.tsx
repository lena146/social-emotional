// 과업 #2 교사 v0.4 화면들이 같이 쓰는 작은 부품.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { AreaId } from '../../data/mock.ts'
import { AREA_TINT } from '../../teacher/parts.tsx'
import { AREA_CHARACTER, Character } from '../../ui/index.ts'
import { AREA_NAME } from '../../ui/Chip.tsx'

/** 글자 링크 색 (+ 질문 더하기 · + 메모 · 수정) */
export const LINK =
  'font-bold text-[#3B42B5] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded'

/** 흰 바탕 큰 틀 (모서리 18 · 옅은 선) */
export const PANEL = 'rounded-card border border-line bg-white'

/** 영역 막대·점 색 (기록 지도와 같은 한 단계 진한 색) */
export const AREA_DOT: Record<AreaId, string> = {
  mind: 'bg-[#FF9F7E]',
  self: 'bg-[#A88DF5]',
  relation: 'bg-[#5FC79F]',
  community: 'bg-[#E9B93C]',
}

export { AREA_TINT }

/** 작은 태그 (11.5 Bold). */
export type TagTone = 'shared' | 'pick' | 'teacher' | 'continue' | 'parent' | 'planned' | 'done' | 'unscheduled' | 'parentWrote' | 'teacherWrote'

const TAG_TONE: Record<TagTone, string> = {
  shared: 'bg-mint-t text-[#1F6B4C]',
  done: 'bg-mint-t text-[#1F6B4C]',
  pick: 'bg-sky-t text-[#2C4F8A]',
  planned: 'bg-sky-t text-[#2C4F8A]',
  teacherWrote: 'bg-sky-t text-[#2C4F8A]',
  teacher: 'border border-dashed border-[#A88DF5] bg-white text-[#5B3FC4]',
  continue: 'bg-soft text-ink',
  unscheduled: 'bg-soft text-ink',
  parent: 'bg-[#FFF0B3] text-[#B4580F]',
  parentWrote: 'bg-[#FFF0B3] text-[#B4580F]',
}

export function Tag({ tone, children, className = '' }: { tone: TagTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-[3px] text-[11.5px] leading-4 font-bold whitespace-nowrap ${TAG_TONE[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

/** 영역 칩 (진한 면) */
export function AreaTag({ area }: { area: AreaId }) {
  const bg = { mind: 'bg-area-mind', self: 'bg-area-self', relation: 'bg-area-relation', community: 'bg-area-community' }[area]
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-[3px] text-[11.5px] leading-4 font-bold whitespace-nowrap text-ink ${bg}`}>{AREA_NAME[area]}</span>
}

/** 「✦ AI 정리 · 고칠 수 있어요」 배지. strong은 진한 lav 면. */
export function AiBadge({ children, strong = false, size = 11.5 }: { children: ReactNode; strong?: boolean; size?: number }) {
  return (
    <span
      style={{ fontSize: size }}
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-[3px] leading-4 font-bold whitespace-nowrap ${
        strong ? 'bg-lav text-ink' : 'bg-lav-t text-[#3B42B5]'
      }`}
    >
      ✦ {children}
    </span>
  )
}

const CHAR_H = { 24: 'h-[24px]!', 28: 'h-[28px]!', 32: 'h-[32px]!', 36: 'h-[36px]!' } as const

/** 영역 캐릭터 (높이 24·28·32·36) */
export function AreaChar({ area, h = 28 }: { area: AreaId; h?: keyof typeof CHAR_H }) {
  return <Character name={AREA_CHARACTER[area]} size="xs" decorative className={CHAR_H[h]} />
}

/** 영역 캐릭터 + 이름 */
export function AreaName({ area, h = 28, className = 'text-[15px]' }: { area: AreaId; h?: keyof typeof CHAR_H; className?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <AreaChar area={area} h={h} />
      <b className={`leading-[1.3] font-bold text-ink ${className}`}>{AREA_NAME[area]}</b>
    </span>
  )
}

/**
 * 그 자리에서 고치는 글 (「AI 정리 · 고칠 수 있어요」).
 * 평소엔 글로 보이고, 누르면 같은 자리에서 입력칸이 됩니다. 칸 밖을 누르거나 Esc면 닫힙니다.
 */
export function InlineEdit({
  value,
  onChange,
  label,
  className = '',
  inputClassName = '',
  multiline = true,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
  inputClassName?: string
  multiline?: boolean
  placeholder?: string
}) {
  const [editing, setEditing] = useState(false)
  const ref = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (editing && ref.current) {
      const el = ref.current
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }, [editing])

  if (editing) {
    return (
      <textarea
        ref={ref}
        aria-label={label}
        value={value}
        rows={1}
        placeholder={placeholder}
        onChange={(event) => {
          if (!multiline) {
            onChange(event.target.value.replace(/\n/g, ' '))
          } else {
            onChange(event.target.value)
          }
          event.target.style.height = 'auto'
          event.target.style.height = `${event.target.scrollHeight}px`
        }}
        onBlur={() => setEditing(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' || (!multiline && event.key === 'Enter')) {
            event.preventDefault()
            setEditing(false)
          }
        }}
        className={`-mx-2 -my-1 block w-[calc(100%+1rem)] resize-none overflow-hidden rounded-[10px] border-[1.5px] border-ink bg-white px-[6.5px] py-[2.5px] focus:outline-none ${className} ${inputClassName}`}
      />
    )
  }
  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      aria-label={`${label} 고치기`}
      title="눌러서 고치기"
      className={`block w-full cursor-text rounded-[8px] text-left decoration-[#A88DF5] decoration-dashed underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      {value || <span className="text-muted">{placeholder ?? '눌러서 적기'}</span>}
    </button>
  )
}

/** 기록지 메모 칸 (옅은 바탕 · 모서리 10). empty면 점선 빈칸. */
export function MemoInput({
  value,
  onChange,
  label,
  placeholder,
  dashed = false,
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  dashed?: boolean
  className?: string
}) {
  return (
    <textarea
      aria-label={label}
      value={value}
      rows={1}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      ref={(el) => {
        if (el) {
          el.style.height = 'auto'
          el.style.height = `${el.scrollHeight + 2}px`
        }
      }}
      className={`block w-full resize-none overflow-hidden rounded-[10px] border [field-sizing:content] px-3 py-[9px] text-[13.5px] leading-[1.5] text-ink placeholder:text-[#9A96A8] focus:border-ink focus:border-[1.5px] focus:outline-none ${
        dashed ? 'border-dashed border-line-strong bg-white' : 'border-line bg-[#FAF9FC]'
      } ${className}`}
    />
  )
}
