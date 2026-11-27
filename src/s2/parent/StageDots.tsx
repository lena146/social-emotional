import { Check } from 'lucide-react'

const STAGES = ['자료 보기', '상담', '기록 확인']

/** 학부모 화면의 세 단계 표시. current보다 앞 단계는 완료로 보입니다. */
export default function StageDots({ current }: { current: number }) {
  return (
    <ol className="flex items-center justify-center gap-1.5" aria-label="상담 단계">
      {STAGES.map((label, index) => {
        const done = index < current
        const now = index === current
        return (
          <li key={label} className="flex items-center gap-1.5">
            {index > 0 ? <span className="text-sm text-muted">→</span> : null}
            <span
              aria-current={now ? 'step' : undefined}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${
                now ? 'bg-step text-step-ink' : done ? 'bg-card text-ink' : 'bg-soft text-muted'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5 text-accent" aria-hidden /> : null}
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
