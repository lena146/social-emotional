import { Link } from 'react-router-dom'
import { nextScenario } from './role.ts'

/** 과업 완료 화면의 이동 버튼: 같은 역할의 다음 과업(있으면)과 처음으로. */
export default function TaskEnd({ current, wide = false, quiet = false }: { current: string; wide?: boolean; quiet?: boolean }) {
  const next = nextScenario(current)
  if (quiet) {
    // 화면 끝에 덧붙이는 작은 이동 링크(본문에 이미 주 버튼이 있을 때).
    const link = 'py-2 text-base font-semibold text-accent underline focus-visible:outline-2 focus-visible:outline-accent'
    return (
      <nav aria-label="과업 이동" className="flex justify-center gap-6">
        {next ? (
          <Link to={next.to} className={link}>
            다음 과업으로
          </Link>
        ) : null}
        <Link to="/" className={link}>
          처음으로
        </Link>
      </nav>
    )
  }
  const base = 'rounded-full px-6 py-3 text-center text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
  return (
    <div className={wide ? 'flex flex-col gap-3' : 'flex flex-wrap gap-3'}>
      {next ? (
        <Link to={next.to} className={`${base} bg-action text-on-action`}>
          다음 과업으로
        </Link>
      ) : null}
      <Link
        to="/"
        className={`${base} ${next ? 'border border-line bg-card text-ink hover:bg-soft' : 'bg-action text-on-action'}`}
      >
        처음으로
      </Link>
    </div>
  )
}
