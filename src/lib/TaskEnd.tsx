import { Link } from 'react-router-dom'
import { NEXT_ACTION } from '../app/nav.ts'

/** 일을 마친 화면의 이어서 할 일 버튼. 실제 앱처럼 다음 화면으로만 이어집니다(허브로 돌아가지 않음). */
export default function TaskEnd({ current, wide = false, quiet = false }: { current: string; wide?: boolean; quiet?: boolean }) {
  const next = NEXT_ACTION[current]
  if (!next) return null
  if (quiet) {
    return (
      <nav aria-label="이어서 하기" className="flex justify-center">
        <Link to={next.to} className="py-2 text-base font-semibold text-accent underline focus-visible:outline-2 focus-visible:outline-accent">
          {next.label}
        </Link>
      </nav>
    )
  }
  return (
    <div className={wide ? 'flex flex-col gap-3' : 'flex flex-wrap gap-3'}>
      <Link
        to={next.to}
        className="rounded-full bg-action px-6 py-3 text-center text-base font-bold text-on-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {next.label}
      </Link>
    </div>
  )
}
