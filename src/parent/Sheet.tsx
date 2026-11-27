import { useContext, useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PhoneHostContext } from './PhoneHost.tsx'

// 열린 시트 순서. Esc는 맨 위 시트만 닫습니다.
const stack: number[] = []
let seq = 0

type Props = {
  title: string
  onClose: () => void
  /** 겹치는 순서: 안내 시트 < AI 대화 < 관찰 기록 */
  layer: 'z-20' | 'z-30' | 'z-40'
  /** true면 폰 화면 전체를 덮고, 본문 스크롤은 children이 맡습니다. */
  full?: boolean
  closeLabel?: string
  footer?: ReactNode
  children: ReactNode
}

/** 폰 안에 뜨는 시트. 열리면 닫기 버튼에 초점을 두고, 닫히면 연 버튼으로 초점을 돌려줍니다. */
export default function Sheet({ title, onClose, layer, full = false, closeLabel = '닫기', footer, children }: Props) {
  const host = useContext(PhoneHostContext)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const id = ++seq
    stack.push(id)
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus({ preventScroll: true })
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && stack[stack.length - 1] === id) {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      const index = stack.indexOf(id)
      if (index >= 0) stack.splice(index, 1)
      if (previous && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  const header = (
    <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-5 pb-3">
      <h2 id={titleId} className="min-w-0 text-lg font-bold leading-snug text-ink">
        {title}
      </h2>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="nowrap-label shrink-0 rounded-full px-3 py-1 text-base font-semibold text-muted focus-visible:outline-2 focus-visible:outline-accent"
      >
        {closeLabel}
      </button>
    </div>
  )

  const body = full ? (
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={`absolute inset-0 ${layer} flex flex-col bg-paper`}>
      {header}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {footer ? <div className="shrink-0 border-t border-line bg-card px-5 py-4">{footer}</div> : null}
    </div>
  ) : (
    <div
      className={`absolute inset-0 ${layer} flex flex-col justify-end bg-ink/40`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="sheet-up flex max-h-[85%] flex-col rounded-t-[18px] bg-card"
      >
        {header}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
        {footer ? <div className="shrink-0 border-t border-line px-5 py-4">{footer}</div> : null}
      </div>
    </div>
  )

  return host ? createPortal(body, host) : body
}
