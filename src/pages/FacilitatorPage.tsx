import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DRAFT } from '../data/mock.ts'
import { loadSourceCheck } from '../lib/sourceLog.ts'
import { resetExperiment } from '../lib/storage.ts'

export default function FacilitatorPage() {
  const [resetDone, setResetDone] = useState(false)
  const [sourceLog, setSourceLog] = useState(loadSourceCheck)

  function handleReset() {
    resetExperiment()
    setSourceLog(loadSourceCheck())
    setResetDone(true)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-8 py-16">
      <p className="text-base font-medium tracking-wide text-accent">실험 진행</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-ink">
        사회정서학습 리포트
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-muted">
        교사 화면과 학부모 화면으로 이동할 수 있습니다. 실험을 처음부터 다시 할 때는
        저장된 내용을 지워 주세요.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          to="/new/teacher"
          className="rounded-[18px] bg-card px-6 py-6 transition hover:bg-soft"
        >
          <span className="block text-sm font-medium text-muted">데스크톱</span>
          <span className="mt-2 block text-xl font-semibold">교사용 화면</span>
          <span className="mt-3 block text-base leading-7 text-muted">
            한 학생의 한 달 기록을 정리해 학부모에게 전할 자료를 준비합니다.
          </span>
        </Link>
        <Link
          to="/new/parent"
          className="rounded-[18px] bg-card px-6 py-6 transition hover:bg-soft"
        >
          <span className="block text-sm font-medium text-muted">모바일</span>
          <span className="mt-2 block text-xl font-semibold">학부모용 화면</span>
          <span className="mt-3 block text-base leading-7 text-muted">
            전달받은 자료에서 자녀의 정서와 또래 관계를 확인합니다.
          </span>
        </Link>
      </div>

      <section className="mt-10 rounded-[18px] bg-card px-6 py-6">
        <h2 className="text-xl font-semibold">출처 확인 기록</h2>
        <dl className="mt-4 space-y-2 text-base leading-7">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">태그에 마우스를 0.5초 이상 올린 횟수</dt>
            <dd className="font-semibold">{sourceLog.hoverDwells}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">태그를 누른 횟수</dt>
            <dd className="font-semibold">{sourceLog.tagClicks}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">원문 대조하기를 누른 횟수</dt>
            <dd className="font-semibold">{sourceLog.compareClicks}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">확인한 문장</dt>
            <dd className="font-semibold">
              {sourceLog.sentenceIds.length} / {DRAFT.length}
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-10">
        <button
          type="button"
          onClick={handleReset}
          className="rounded-full bg-action px-5 py-3 text-base font-medium text-on-action"
        >
          실험 초기화
        </button>
        {resetDone ? (
          <p className="mt-4 text-base text-muted" role="status">
            이 브라우저에 저장된 실험 내용을 지웠습니다.
          </p>
        ) : null}
      </div>
    </main>
  )
}
