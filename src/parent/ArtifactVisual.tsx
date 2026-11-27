import { ARTIFACT_VISUALS } from '../data/mock.ts'
import type { SelRecord } from '../data/mock.ts'

const BODY_PART: Record<string, { cx: number; cy: number }> = {
  목: { cx: 60, cy: 58 },
  가슴: { cx: 60, cy: 86 },
}

export default function ArtifactVisual({
  record,
  caption = true,
  large = false,
}: {
  record: SelRecord
  caption?: boolean
  large?: boolean
}) {
  const visual = ARTIFACT_VISUALS[record.id]
  if (!visual) return null

  return (
    <div className="w-full space-y-2">
      {visual.kind === 'emotionCard' ? (
        <div
          className={`flex flex-col items-center rounded-[18px] bg-point text-point-ink ${
            large ? 'min-h-[140px] w-full justify-center px-4 py-5' : 'w-36 px-4 py-4'
          }`}
        >
          <Face large={large} />
          <p className={`font-bold ${large ? 'mt-3 text-xl' : 'mt-2 text-base'}`}>{visual.label}</p>
        </div>
      ) : null}
      {visual.kind === 'bodyMap' ? <BodyMap parts={visual.parts} large={large} /> : null}
      {visual.kind === 'notes' ? (
        <div className={`flex flex-col gap-1.5 py-1 ${large ? 'min-h-[140px] justify-center' : ''}`}>
          {visual.notes.map((note, index) => (
            <p
              key={note}
              className="w-[92%] rounded-[8px] bg-point px-3 py-2 text-base leading-snug text-point-ink"
              style={{
                transform: `rotate(${[-3, 2, -1.5][index] ?? 0}deg)`,
                marginLeft: index % 2 === 0 ? 0 : 16,
              }}
            >
              {note}
            </p>
          ))}
        </div>
      ) : null}
      {visual.kind === 'weather' ? (
        <div
          className={`flex items-center gap-3 rounded-[18px] bg-soft ${
            large ? 'min-h-[140px] justify-center px-4' : 'px-4 py-3'
          }`}
        >
          <Sun large={large} />
          <p className={`font-bold ${large ? 'text-xl' : 'text-base'}`}>{visual.label}</p>
        </div>
      ) : null}
      {visual.kind === 'quoteSheet' && record.childWords ? (
        <div
          className={`rounded-[8px] border border-line bg-card px-4 text-base leading-8 ${
            large ? 'flex min-h-[140px] items-center py-4' : 'py-3'
          }`}
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent, transparent 31px, var(--color-line) 32px)',
          }}
        >
          “{record.childWords}”
        </div>
      ) : null}
      {caption ? (
        <p className="text-base leading-7 text-muted">아이가 직접 만든 활동 결과물을 옮겨 그린 것입니다.</p>
      ) : null}
    </div>
  )
}

function Face({ large = false }: { large?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={large ? 'h-24 w-24' : 'h-16 w-16'} aria-hidden>
      <circle cx="32" cy="32" r="26" fill="none" className="stroke-point-ink" strokeWidth="2.5" />
      <circle cx="22" cy="28" r="2.5" className="fill-point-ink" />
      <circle cx="42" cy="28" r="2.5" className="fill-point-ink" />
      <path d="M22 42h20" fill="none" className="stroke-point-ink" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function BodyMap({ parts, large = false }: { parts: string[]; large?: boolean }) {
  return (
    <svg viewBox="0 0 120 180" className={large ? 'mx-auto h-40 w-28' : 'h-44 w-28'} aria-hidden>
      <circle cx="60" cy="28" r="16" fill="none" className="stroke-ink" strokeWidth="2.5" />
      <path
        d="M60 44 v18 M42 70 h36 M60 62 v46 M60 108 l-16 40 M60 108 l16 40 M42 70 l-14 28 M78 70 l14 28"
        fill="none"
        className="stroke-ink"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {parts.map((part) => {
        const spot = BODY_PART[part]
        if (!spot) return null
        return <circle key={part} cx={spot.cx} cy={spot.cy} r="8" className="fill-accent" />
      })}
    </svg>
  )
}

function Sun({ large = false }: { large?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={large ? 'h-20 w-20' : 'h-12 w-12'} aria-hidden>
      <circle cx="24" cy="24" r="8" className="fill-bar-relation" />
      <g className="stroke-ink" strokeWidth="2" strokeLinecap="round">
        <path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4" />
      </g>
    </svg>
  )
}
