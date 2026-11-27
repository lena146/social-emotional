import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { AreaId } from '../../data/mock.ts'
import { AREA_SCOPE, SCOPE_TITLE, WONDERS, type ScopeLine, type WonderId } from '../../data/mockExplain.ts'
import { countParent } from '../../lib/logParent.ts'

/** FF02 영역 카드 안의 접힌 상자: 알 수 있는 것 / 알기 어려운 것 → 더 알고 싶은 점 4가지. */
export default function ScopeBox({
  area,
  sharedIds,
  onWonder,
}: {
  area: AreaId
  sharedIds: Set<string>
  onWonder: (id: WonderId) => void
}) {
  const [open, setOpen] = useState(false)
  const scope = AREA_SCOPE[area]
  const visible = (line: ScopeLine) => line.recordIds.every((id) => sharedIds.has(id))
  const known = scope.known.filter(visible)
  const unknown = scope.unknown.filter(visible)
  const panelId = `scope-${area}`

  return (
    <div className="mt-4 rounded-[18px] bg-soft">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (!open) countParent('scopeOpens')
          setOpen((value) => !value)
        }}
        className="flex w-full items-center gap-2 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="min-w-0 flex-1 text-base font-semibold text-ink">{SCOPE_TITLE}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id={panelId} className={`reveal ${open ? 'open' : ''}`} inert={!open}>
        <div className="reveal-inner">
          <div className="space-y-4 px-4 pb-4">
            {known.length > 0 ? (
              <div>
                <p className="text-sm font-semibold text-accent">알 수 있는 것</p>
                <ul className="mt-1 space-y-1">
                  {known.map((line) => (
                    <li key={line.text} className="text-base leading-7 text-ink">
                      {line.text}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div>
              <p className="text-sm font-semibold text-muted">알기 어려운 것</p>
              <ul className="mt-1 space-y-1">
                {unknown.map((line) => (
                  <li key={line.text} className="text-base leading-7 text-ink">
                    {line.text}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted">더 알고 싶은 점</p>
              <div className="mt-2 space-y-2">
                {WONDERS.map((wonder) => (
                  <button
                    key={wonder.id}
                    type="button"
                    onClick={() => onWonder(wonder.id)}
                    className="flex w-full items-center gap-2 rounded-[14px] bg-card px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className="min-w-0 flex-1 text-base leading-6 text-ink">{wonder.label}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
