import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import type { AreaId } from '../data/mock.ts'
import { ActivitySheet } from '../ui/ActivitySheet.tsx'
import { AREA_NAME } from '../ui/Chip.tsx'
import type { ClassActivity } from './v04.ts'

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const AREA_BG: Record<AreaId, string> = {
  mind: 'bg-area-mind',
  self: 'bg-area-self',
  relation: 'bg-area-relation',
  community: 'bg-area-community',
}

/** 작은 알약 꼬리표 (피그마: 좌우 9 · 위아래 3, 굵게). size는 피그마 글자 크기. */
export function Tag({
  children,
  tone = 'soft',
  size = 11.5,
}: {
  children: ReactNode
  tone?: 'soft' | 'ink' | 'white' | 'lav' | 'hl' | AreaId
  size?: 11.5 | 12.5
}) {
  const bg =
    tone === 'soft'
      ? 'bg-soft text-ink'
      : tone === 'ink'
        ? 'bg-ink text-white'
        : tone === 'white'
          ? 'bg-white text-ink'
          : tone === 'lav'
            ? 'bg-lav-t text-[#4b3fb0]'
            : tone === 'hl'
              ? 'bg-hl text-[#bf6100]'
              : `${AREA_BG[tone]} text-ink`
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-[9px] py-[3px] leading-[1.5] font-bold whitespace-nowrap ${bg} ${
        size === 11.5 ? 'text-[11.5px]' : 'text-[12.5px]'
      }`}
    >
      {children}
    </span>
  )
}

export function AreaTag({ area, size = 11.5 }: { area: AreaId; size?: 11.5 | 12.5 }) {
  return (
    <Tag tone={area} size={size}>
      {AREA_NAME[area]}
    </Tag>
  )
}

/** 18px 네모 체크(피그마: 고르면 ink 면, 아니면 흰 면 + 1.5px 선). 실제 입력은 감싼 label이 받습니다. */
export function CheckMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] ${on ? 'bg-ink text-white' : 'border-[1.5px] border-[#c9c4d6] bg-white'}`}
    >
      {on ? <Check className="size-3" strokeWidth={3.5} /> : null}
    </span>
  )
}

/** 18px 동그라미 고르기. */
export function RadioMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-[18px] shrink-0 place-items-center rounded-full ${on ? 'bg-ink' : 'border-[1.5px] border-[#c9c4d6] bg-white'}`}
    >
      {on ? <span className="size-[7px] rounded-full bg-white" /> : null}
    </span>
  )
}

/** 학생 동그라미(개별 목표면 peach, 아니면 옅은 보라 회색). */
export function Avatar({ on, size }: { on: boolean; size: number }) {
  return <span aria-hidden className={`shrink-0 rounded-full ${on ? 'bg-peach' : 'bg-[#ece9f3]'}`} style={{ width: size, height: size }} />
}

/** 「자료 보기」 서랍: 활동지 그림과 학년 (버튼동작안 D-1 「자료 보기」). */
export function MaterialDrawer({ activity, onClose }: { activity: ClassActivity; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    closeRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const material = activity.material
  if (!material) return null
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="서랍 닫기" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink/25" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${material.name} 미리보기`}
        className="sheet-up absolute inset-y-0 right-0 flex w-[min(440px,100vw)] flex-col overflow-y-auto bg-card px-6 py-6 shadow-float"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13.8px] font-bold text-muted">학급 자료실 · {material.grade}</div>
            <h2 className="mt-0.5 text-[20px] leading-snug font-extrabold tracking-[-0.02em] text-ink">{material.name}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className={`grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong text-ink hover:bg-soft ${FOCUS}`}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <ActivitySheet id={material.sheet} className="mt-4 w-full" />
        <dl className="mt-4 grid grid-cols-[72px_1fr] gap-y-2 text-[14.3px] leading-[1.6]">
          <dt className="font-bold text-muted">쓰는 활동</dt>
          <dd className="text-ink">{activity.title}</dd>
          <dt className="font-bold text-muted">언제</dt>
          <dd className="text-ink">{activity.chip}</dd>
          <dt className="font-bold text-muted">학년</dt>
          <dd className="text-ink">{material.grade}</dd>
        </dl>
      </aside>
    </div>
  )
}

/**
 * 누르면 그 자리에서 고치는 문장 (3-3 「문장을 누르면 바로 고칠 수 있어요」).
 * Enter 또는 바깥을 누르면 저장, Esc는 취소. 확정한 뒤에는 고칠 수 없습니다.
 */
export function EditableText({
  value,
  onSave,
  className = '',
  label,
  readOnly = false,
}: {
  value: string
  onSave: (next: string) => void
  className?: string
  label: string
  readOnly?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && ref.current) {
      const el = ref.current
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }, [editing])

  if (readOnly) return <span className={className}>{value}</span>

  if (editing) {
    const commit = () => {
      const next = draft.trim()
      if (next && next !== value) onSave(next)
      setEditing(false)
    }
    return (
      <textarea
        ref={ref}
        aria-label={`${label} 고치기`}
        value={draft}
        rows={1}
        onChange={(event) => {
          setDraft(event.target.value)
          event.target.style.height = 'auto'
          event.target.style.height = `${event.target.scrollHeight}px`
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            commit()
          }
          if (event.key === 'Escape') {
            setDraft(value)
            setEditing(false)
          }
        }}
        className={`block w-full resize-none overflow-hidden rounded-[8px] border border-ink bg-white px-2 py-1 outline-none ${className}`}
      />
    )
  }
  return (
    <button
      type="button"
      title="눌러서 고치기"
      onClick={() => {
        setDraft(value)
        setEditing(true)
      }}
      className={`-mx-1 rounded-[6px] px-1 text-left hover:bg-hl/70 ${FOCUS} ${className}`}
    >
      {value}
    </button>
  )
}
