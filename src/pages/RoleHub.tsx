import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SCENARIOS } from '../lib/role.ts'
import { resetExperiment } from '../lib/storage.ts'

export default function RoleHub({ role }: { role: 'teacher' | 'parent' }) {
  const [resetDone, setResetDone] = useState(false)
  const list = SCENARIOS[role]
  const isTeacher = role === 'teacher'

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-base font-medium tracking-wide text-accent">
        {isTeacher ? '교사용 · 데스크톱' : '학부모용 · 모바일'}
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-ink">
        이음 사회정서학습
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-muted">
        진행자가 안내하는 순서대로 하나씩 열어 주세요. 앞 과업에서 입력한 내용은 이 브라우저에 저장됩니다.
      </p>

      <ol className="mt-10 grid gap-4">
        {list.map((s) => (
          <li key={s.to}>
            {'pre' in s ? (
              <Link to={s.pre.to} className="mb-2 block rounded-[18px] bg-card px-6 py-4 text-base font-semibold text-step-ink transition hover:bg-soft">
                과업 {s.no} · {s.pre.label}
              </Link>
            ) : null}
            <Link to={s.to} className="block rounded-[18px] bg-card px-6 py-6 transition hover:bg-soft">
              <span className="flex items-center gap-3 text-sm font-medium text-muted">
                <span className="rounded-full bg-step px-2.5 py-0.5 text-step-ink">과업 {s.no}</span>
              </span>
              <span className="mt-3 block text-xl font-semibold">{s.title}</span>
              <span className="mt-2 block text-base leading-7 text-muted">{s.desc}</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-4 text-base">
        <button
          type="button"
          onClick={() => {
            if (!window.confirm('이 브라우저에 저장된 입력과 진행자 기록을 모두 지울까요?')) return
            resetExperiment()
            setResetDone(true)
          }}
          className="rounded-full border border-line bg-card px-5 py-3 font-medium text-ink hover:bg-soft"
        >
          처음부터 다시 하기
        </button>
        <Link to="/facilitator" className="text-muted underline">
          진행자 기록 보기
        </Link>
        {resetDone ? (
          <p className="w-full text-muted" role="status">
            이 브라우저에 저장된 내용을 지웠습니다.
          </p>
        ) : null}
      </div>
    </main>
  )
}
