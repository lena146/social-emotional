// 과업 #2 상담 · 교사 (v0.4, 피그마 11/29 안 2-1 · 2-2 · 2-4 · 2-5).
// 1. 학생 고르기 → 2. 상담 준비 → 3. 상담 중 기록 → 4. 상담일지 → 공유본 보냄.
// 교사 앱 안에서만 저장합니다. 학부모 앱으로 넘기는 값은 없습니다.
import { useEffect, useState, type ReactNode } from 'react'
import { STUDENT } from '../data/mock.ts'
import { logS2 } from '../lib/logS2.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import { PageHead } from '../s2/parts.tsx'
import { loadS2, saveS2 } from '../s2/storage.ts'
import JournalStep from '../s2/teacher/JournalStep.tsx'
import PrepStep from '../s2/teacher/PrepStep.tsx'
import RecordStep, { recordCounts } from '../s2/teacher/RecordStep.tsx'
import SelectStep, { type StudentFilter, type StudentSort } from '../s2/teacher/SelectStep.tsx'
import {
  draftJournal,
  initialTeacherState,
  isTeacherState,
  S2_TEACHER_V4_KEY,
  type Step,
  type TeacherState,
} from '../s2/teacher/state.ts'
import { CLASS_STUDENTS, SHARE_PARTS } from '../s2/teacher/v04.ts'
import TeacherChrome, { ChromeFooter as Footer, ChromePrimary as Primary, ChromeSecondary as Secondary } from '../teacher/TeacherChrome.tsx'
import { Card, Character } from '../ui/index.ts'
import { AiWorking, PendingLabel, StepFade, usePending, WAIT } from '../ui/Loading.tsx'

const STEPS = [
  { id: 1, label: '학생 고르기' },
  { id: 2, label: '상담 준비' },
  { id: 3, label: '상담 중 기록' },
  { id: 4, label: '상담일지' },
] as const

const HEAD: Record<Step, { title: string; sub: string }> = {
  1: {
    title: `10월 학부모 상담 · ${STUDENT.classLabel}`,
    sub: '학생을 누르면 그 학생의 사회정서학습 기록이 모여 상담 준비가 시작돼요.',
  },
  2: {
    title: `상담 준비 · ${STUDENT.name}`,
    sub: `${STUDENT.name}이의 사회정서학습 기록이 한곳에 모였어요. AI가 만든 상담일지 초안을 고치고 더한 뒤, 학부모에게 미리 보낼 것을 골라요.`,
  },
  3: {
    title: `상담 중 · ${STUDENT.name} 어머니와`,
    sub: '상담하며 들은 말과 정한 일을 기록지 칸에 메모로 남기면, 상담을 마칠 때 AI가 10월 사회정서학습 기록과 함께 상담일지로 정리해요.',
  },
  4: {
    title: `상담일지 · ${STUDENT.name}`,
    sub: 'AI가 10월 사회정서학습 기록과 상담 기록지 메모를 모아 상담일지 초안을 만들었어요. 고친 뒤 공유본을 보내요.',
  },
}

type Working = null | 'gather' | 'journal'
type PendingKey = 'present' | 'start' | 'share'

export default function S2TeacherPage() {
  const [state, setState] = useState<TeacherState>(() => loadS2(S2_TEACHER_V4_KEY, initialTeacherState(), isTeacherState))
  const [selected, setSelected] = useState('haram')
  const [filter, setFilter] = useState<StudentFilter>('all')
  const [sort, setSort] = useState<StudentSort>('default')
  const [working, setWorking] = useState<Working>(null)
  const wait = usePending<PendingKey>()
  const ai = usePending<'gather' | 'journal'>()

  useEffect(() => {
    saveS2(S2_TEACHER_V4_KEY, state)
  }, [state])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.step, state.shared, working])

  const view = state.shared ? 'done' : String(state.step)
  useStepHistory(view, (target) => {
    if (target === 'done') return
    goStep(Number(target) as Step)
  })

  function patch(next: Partial<TeacherState>) {
    setState((current) => ({ ...current, ...next }))
  }

  function canOpen(step: Step) {
    return step === 1 || (step === 2 && state.prepared) || (step === 3 && state.started) || (step === 4 && state.finished)
  }

  function goStep(step: Step) {
    if (working || wait.isBusy() || ai.isBusy()) return
    if (canOpen(step)) patch({ step, shared: false })
  }

  // 1 → 2: 하람 자료를 모아 상담일지 초안을 만드는 동안 기다림 카드.
  function prepare() {
    if (selected !== 'haram') return
    if (state.prepared) {
      patch({ step: 2 })
      return
    }
    ai.run('gather', WAIT.ai, () => {
      setWorking(null)
      patch({ prepared: true, step: 2 })
    }, () => setWorking('gather'))
  }

  function present() {
    if (state.present) return
    const checked = state.checks.filter((q) => q.on && q.text.trim()).length
    logS2.sent(4, 1, checked)
    wait.run('present', WAIT.send, () => patch({ present: true }))
  }

  function start() {
    if (state.started) {
      patch({ step: 3 })
      return
    }
    wait.run('start', WAIT.send, () => patch({ started: true, step: 3 }))
  }

  // 3 → 4: 「상담 마치기 · AI가 상담일지로 정리」. 기록지 메모로 일지 초안을 만듭니다.
  function finish() {
    if (state.finished) {
      patch({ step: 4 })
      return
    }
    ai.run('journal', WAIT.ai, () => {
      setWorking(null)
      setState((current) => ({ ...current, ...draftJournal(current), finished: true, step: 4 }))
    }, () => setWorking('journal'))
  }

  function share() {
    if (state.shared) return
    const { memos, agreed } = recordCounts(state)
    logS2.shared(memos, agreed)
    wait.run('share', WAIT.send, () => patch({ shared: true }))
  }

  const pickedName = CLASS_STUDENTS.find((s) => s.id === selected)?.name ?? '학생'
  const checkedCount = state.checks.filter((q) => q.on && q.text.trim()).length

  let primary: ReactNode = null
  let back: ReactNode = null
  if (state.step === 1) {
    primary = (
      <Primary disabled={selected !== 'haram' || working !== null} onClick={prepare}>
        <PendingLabel pending={working === 'gather'} label={`${pickedName} 상담 준비하기`} pendingLabel="자료 모으는 중…" />
      </Primary>
    )
  } else if (state.step === 2) {
    back = <Secondary onClick={() => goStep(1)}>이전</Secondary>
    primary = (
      <Primary disabled={wait.pending !== null} onClick={start}>
        <PendingLabel pending={wait.pending === 'start'} label={state.started ? '다음: 상담 중 기록' : '상담 시작'} pendingLabel="상담 여는 중…" />
      </Primary>
    )
  } else if (state.step === 3) {
    back = <Secondary onClick={() => goStep(2)}>이전</Secondary>
    primary = (
      <Primary disabled={working !== null} onClick={finish}>
        {state.finished ? '다음: 상담일지' : '상담 마치기 · AI가 상담일지로 정리'}
      </Primary>
    )
  } else {
    back = <Secondary onClick={() => goStep(3)}>이전</Secondary>
    primary = (
      <Primary disabled={wait.pending !== null} onClick={share}>
        <PendingLabel pending={wait.pending === 'share'} label="공유본 확인하고 보내기" pendingLabel="보내는 중…" />
      </Primary>
    )
  }

  // 머리 오른쪽 버튼: 2단계만 「학부모에게 미리 보내기」(아래 바는 「상담 시작」).
  const headAction =
    state.step === 2 ? (
      <Primary disabled={state.present || wait.pending !== null} onClick={present}>
        <PendingLabel
          pending={wait.pending === 'present'}
          label={state.present ? '미리 보냈어요 ✓' : '학부모에게 미리 보내기'}
          pendingLabel="보내는 중…"
        />
      </Primary>
    ) : (
      primary
    )

  const footer =
    working || state.shared ? null : (
      <Footer note={state.step === 2 && state.present ? `확인할 것 ${checkedCount}개를 학부모에게 미리 보냈어요.` : undefined}>
        {back}
        {primary}
      </Footer>
    )

  let body: ReactNode
  if (working === 'gather') {
    body = <AiWorking character="cast-mongi" title="하람이 기록을 모으고 있어요" sub="AI가 상담일지 초안(주제 · 확인할 것 · 함께 정할 것)을 만들어요." />
  } else if (working === 'journal') {
    body = <AiWorking character="cast-mongi" title="AI가 상담일지로 정리하고 있어요" sub="10월 사회정서학습 기록과 상담 기록지 메모를 모으는 중이에요." />
  } else if (state.shared) {
    body = (
      <div className="mx-auto flex max-w-[560px] flex-col items-center py-12 text-center">
        <Character name="emo-joy" size="xl" decorative />
        <h1 className="mt-4 text-[28px] font-extrabold tracking-[-0.02em]">하람 어머니께 상담일지 공유본을 보냈어요</h1>
        <Card tone="summary" className="mt-5 w-full text-left">
          <div className="text-[13.8px] font-bold text-muted">공유본에 담긴 것</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SHARE_PARTS.map((label) => (
              <span key={label} className="rounded-full bg-mint-t px-2.5 py-[3px] text-[13.3px] font-bold text-[#1F5A43]">
                {label}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[14px] text-muted">교사 메모 {state.teacherMemos.length}개는 빠졌어요. 일지에만 남아 있어요.</p>
        </Card>
        <div className="mt-6">
          <TaskEnd current="/new/s2/teacher" />
        </div>
        <button type="button" onClick={() => patch({ shared: false })} className="mt-4 text-sm text-muted underline">
          상담일지 다시 보기
        </button>
      </div>
    )
  } else {
    const head = HEAD[state.step]
    body = (
      <div className="flex flex-col gap-5">
        <PageHead title={head.title} sub={head.sub} action={headAction} />
        {state.step === 1 ? (
          <SelectStep
            selected={selected}
            onSelect={setSelected}
            filter={filter}
            onFilter={setFilter}
            sort={sort}
            onSort={setSort}
            action={
              <button
                type="button"
                disabled={working !== null}
                onClick={prepare}
                className="w-full rounded-full bg-action py-3 text-[14.5px] font-bold text-on-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
              >
                하람 상담 준비하기
              </button>
            }
          />
        ) : state.step === 2 ? (
          <PrepStep
            state={state}
            onInfo={(info) => patch({ info })}
            onHeadline={(headline) => patch({ headline })}
            onCheck={(id, change) => {
              if (change.text !== undefined) logS2.questionEdit(id)
              setState((current) => ({ ...current, checks: current.checks.map((q) => (q.id === id ? { ...q, ...change } : q)) }))
            }}
            onAddCheck={(area) => {
              logS2.questionAdd()
              setState((current) => ({
                ...current,
                checks: [...current.checks, { id: `c-${Date.now()}`, area, text: '', on: true }],
              }))
            }}
            onSchool={(area, text) => setState((current) => ({ ...current, schoolSummary: { ...current.schoolSummary, [area]: text } }))}
          />
        ) : state.step === 3 ? (
          <RecordStep
            state={state}
            onList={(field, area, list) => setState((current) => ({ ...current, [field]: { ...current[field], [area]: list } }))}
            onText={(field, text) => patch({ [field]: text })}
          />
        ) : (
          <JournalStep
            state={state}
            onSummary={(summary) => {
              logS2.summaryEdit()
              patch({ summary })
            }}
            onRow={(area, row) => setState((current) => ({ ...current, rows: { ...current.rows, [area]: row } }))}
            onTeacherMemos={(teacherMemos) => patch({ teacherMemos })}
            onNext={(next) => patch({ next })}
            onAfter={(note) => setState((current) => ({ ...current, after: [...current.after, note] }))}
          />
        )}
      </div>
    )
  }

  return (
    <TeacherChrome
      step={state.step}
      draftReady={state.prepared}
      onStep={(step) => goStep(step as Step)}
      steps={STEPS}
      context={state.step === 1 ? '10월 학부모 상담 주간' : `10월 학부모 상담 · ${STUDENT.name}`}
      footer={footer}
    >
      <StepFade stepKey={working ?? (state.shared ? 'done' : String(state.step))}>{body}</StepFade>
    </TeacherChrome>
  )
}
