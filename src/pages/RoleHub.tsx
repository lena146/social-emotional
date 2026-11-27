import { Link } from 'react-router-dom'
import { SCENARIOS } from '../lib/role.ts'

export default function RoleHub({ role }: { role: 'teacher' | 'parent' }) {
  const list = SCENARIOS[role]
  const isTeacher = role === 'teacher'

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-12 md:px-6 md:py-16">
      <p className="text-base font-medium tracking-wide text-accent">{isTeacher ? '교사용' : '학부모용'}</p>
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">이음 사회정서학습</h1>
      <p className="mt-4 text-lg leading-8 text-muted">진행자가 안내하는 순서대로 하나씩 열어 주세요.</p>

      <ol className="mt-10 grid gap-4">
        {list.map((s) => (
          <li key={s.to}>
            {'pre' in s ? (
              <Link
                to={s.pre.to}
                className="mb-2 block rounded-[18px] bg-card px-5 py-4 text-base font-semibold text-step-ink transition hover:bg-soft md:px-6"
              >
                과업 {s.no} · {s.pre.label}
              </Link>
            ) : null}
            <Link to={s.to} className="block rounded-[18px] bg-card px-5 py-6 transition hover:bg-soft md:px-6">
              <span className="text-sm font-semibold text-step-ink">과업 {s.no}</span>
              <span className="mt-1 block text-xl font-semibold">{s.title}</span>
              <span className="mt-2 block text-base leading-7 text-muted">{s.desc}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  )
}
