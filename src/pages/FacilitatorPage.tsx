import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DRAFT } from '../data/mock.ts'
import { PARENT_LOG_ITEMS, loadParentLog } from '../lib/logParent.ts'
import { S1_TEACHER_LOG_ITEMS, loadS1TeacherLog } from '../lib/logS1Teacher.ts'
import { S2_LOG_ITEMS, loadS2Log } from '../lib/logS2.ts'
import { S3_LOG_ITEMS, loadS3Log } from '../lib/logS3.ts'
import { loadS4Log } from '../lib/logS4.ts'
import { loadSourceCheck } from '../lib/sourceLog.ts'
import { resetExperiment } from '../lib/storage.ts'
import { SCENARIOS } from '../lib/role.ts'

type Row = { label: string; value: string | number }
type Section = { title: string; rows: Row[] }

function yesNo(v: boolean) {
  return v ? '예' : '아니요'
}

function collect(): Section[] {
  const src = loadSourceCheck()
  const s1t = loadS1TeacherLog()
  const parent = loadParentLog()
  const s2 = loadS2Log()
  const s3 = loadS3Log()
  const s4 = loadS4Log()
  return [
    {
      title: '#1 교사 · FF01',
      rows: [
        { label: '출처 태그에 0.5초 이상 올린 횟수', value: src.hoverDwells },
        { label: '출처 태그를 누른 횟수', value: src.tagClicks },
        { label: '원문 대조하기를 누른 횟수', value: src.compareClicks },
        { label: '출처를 확인한 문장', value: `${src.sentenceIds.length} / ${DRAFT.length}` },
        ...(s1t ? S1_TEACHER_LOG_ITEMS.map((i) => ({ label: i.label, value: i.read(s1t) })) : [{ label: '공유 기록', value: '아직 공유 전' }]),
      ],
    },
    {
      title: '#1·#2 학부모 · FF01 · FF02 · FF10',
      rows: PARENT_LOG_ITEMS.map((i) => ({ label: `${i.group} ${i.label}`, value: i.read(parent) })),
    },
    { title: '#2 상담 · FF09', rows: S2_LOG_ITEMS.map((i) => ({ label: i.label, value: i.read(s2) })) },
    { title: '#3 교사 · FF20', rows: S3_LOG_ITEMS.map((i) => ({ label: i.label, value: i.read(s3) })) },
    {
      title: '#4 학부모 · FF17',
      rows: [
        { label: '살펴볼 질문을 연 횟수', value: s4.lookOpens },
        { label: '질문 보기 전 첫마디를 고친 횟수', value: s4.firstWordEditsBeforeLook },
        { label: '질문 본 뒤 첫마디를 고친 횟수', value: s4.firstWordEditsAfterLook },
        { label: '살펴볼 질문에 답한 수', value: s4.lookAnswered },
        { label: '돌아볼 질문에 답한 수', value: s4.reflectAnswered },
        { label: '선생님께 질문을 남김', value: yesNo(s4.teacherQuestionSaved) },
        { label: '남긴 질문을 초안에서 고침', value: yesNo(s4.teacherQuestionEdited) },
      ],
    },
  ]
}

export default function FacilitatorPage() {
  const [sections, setSections] = useState<Section[]>(collect)
  const [resetDone, setResetDone] = useState(false)

  useEffect(() => {
    const refresh = () => setSections(collect())
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-14">
      <p className="text-base font-medium tracking-wide text-accent">진행자용</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">실험 진행과 관찰 기록</h1>
      <p className="mt-3 text-base leading-7 text-muted">
        참여자 화면에는 보이지 않습니다. 기록은 이 브라우저에만 저장됩니다.
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {(['teacher', 'parent'] as const).map((role) => (
          <div key={role} className="rounded-[18px] bg-card px-6 py-5">
            <h2 className="text-lg font-semibold">{role === 'teacher' ? '교사 과업' : '학부모 과업'}</h2>
            <ul className="mt-3 space-y-2 text-base">
              {SCENARIOS[role].map((s) => (
                <li key={s.to}>
                  <Link to={s.to} className="text-accent underline">
                    {s.no} {s.title}
                  </Link>
                  <span className="ml-2 text-sm text-muted">{s.codes}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-4">
        {sections.map((sec) => (
          <section key={sec.title} className="rounded-[18px] bg-card px-6 py-5">
            <h2 className="text-lg font-semibold">{sec.title}</h2>
            <dl className="mt-3 divide-y divide-line text-base">
              {sec.rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-6 py-2">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="shrink-0 font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => {
            if (!window.confirm('관찰 기록과 참여자 입력을 모두 지울까요?')) return
            resetExperiment()
            setSections(collect())
            setResetDone(true)
          }}
          className="rounded-full bg-action px-5 py-3 text-base font-medium text-on-action"
        >
          실험 초기화
        </button>
        <button type="button" onClick={() => setSections(collect())} className="text-base text-muted underline">
          기록 새로 읽기
        </button>
        {resetDone ? (
          <p className="w-full text-base text-muted" role="status">
            이 브라우저에 저장된 실험 내용을 지웠습니다.
          </p>
        ) : null}
      </div>
    </main>
  )
}
