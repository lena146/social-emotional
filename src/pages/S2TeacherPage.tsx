import { useEffect, useRef, useState, type ReactNode } from 'react'
import { STUDENT } from '../data/mock.ts'
import { COUNSEL_INFO } from '../data/mockS2.ts'
import { logS2 } from '../lib/logS2.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import { PageHead } from '../s2/parts.tsx'
import { S2_TEACHER_KEY, loadS2, saveS2 } from '../s2/storage.ts'
import PrepStep from '../s2/teacher/PrepStep.tsx'
import RecordStep from '../s2/teacher/RecordStep.tsx'
import SelectStep from '../s2/teacher/SelectStep.tsx'
import { draftQuestions, initialTeacherState, isTeacherState, topicById, type TeacherState } from '../s2/teacher/state.ts'
import TeacherChrome, { ChromeFooter as Footer, ChromePrimary as Primary, ChromeSecondary as Secondary } from '../teacher/TeacherChrome.tsx'
import { Card, Character } from '../ui/index.ts'
import { AiWorking, PendingLabel, StepFade, usePending, WAIT } from '../ui/Loading.tsx'

const STEPS = [
  { id: 1, label: '함께 볼 자료' },
  { id: 2, label: '상담 준비' },
  { id: 3, label: '상담 기록' },
] as const

const HEAD = {
  1: {
    title: '이번 상담에서 나눌 이야기',
    sub: '한 달 기록을 영역 구분 없이 모아 AI가 주제를 추천했어요. 주제마다 함께 보여 줄 자료를 고르세요.',
  },
  2: { title: '상담 준비', sub: '학부모 답이 도착했어요. 질문 카드에 학교 활동과 집에서 본 모습을 나란히 놓았어요.' },
  3: { title: '상담 기록', sub: '질문마다 나눈 내용과 학교·가정에서 할 일을 적어요. 요약은 AI가 채우고 선생님이 고쳐요.' },
} as const

type Phase = 'idle' | 'sending' | 'arrived'

export default function S2TeacherPage() {
  const [state, setState] = useState<TeacherState>(() => loadS2(S2_TEACHER_KEY, initialTeacherState(), isTeacherState))
  const [phase, setPhase] = useState<Phase>('idle')
  const timers = useRef<number[]>([])
  // 상담 시작·공유: 누른 순간 로그, 잠깐 뒤 다음 화면.
  const wait = usePending<'start' | 'share'>()

  useEffect(() => {
    saveS2(S2_TEACHER_KEY, state)
  }, [state])
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.step, state.shared])

  // 브라우저 뒤로가기·앞으로가기를 화면 안 단계 이동으로 받습니다.
  const view = state.shared ? 'done' : String(state.step)
  useStepHistory(view, (target) => {
    if (phase !== 'idle' || target === 'done') return
    goStep(Number(target))
  })

  function patch(next: Partial<TeacherState>) {
    setState((current) => ({ ...current, ...next }))
  }

  function goStep(step: number) {
    if (phase !== 'idle' || wait.isBusy()) return
    if (step === 1 || (step === 2 && state.sent) || (step === 3 && state.started)) {
      patch({ step: step as TeacherState['step'], shared: false })
    }
  }

  const pickedTopics = state.picked.map((id) => topicById(state, id)).filter(Boolean)
  const materialCount = state.picked.reduce((sum, id) => sum + (state.materials[id]?.length ?? 0), 0)
  const emptyTopic = state.picked.some((id) => (state.materials[id]?.length ?? 0) === 0)
  const canSend = pickedTopics.length > 0 && !emptyTopic

  function send() {
    if (phase !== 'idle' || state.sent || !canSend) return
    const asks = state.picked.reduce((sum, id) => sum + (state.asks[id]?.length ?? 0), 0)
    logS2.sent(pickedTopics.length, materialCount, asks)
    // 보내기(버튼 안 점) → 답 도착 + AI가 질문 카드 정리(카드) → 상담 준비.
    setPhase('sending')
    timers.current.push(
      window.setTimeout(() => {
        setPhase('arrived')
        setState((current) => ({ ...current, sent: true, questions: draftQuestions(current) }))
      }, WAIT.send),
      window.setTimeout(() => {
        setPhase('idle')
        patch({ step: 2 })
      }, WAIT.send + WAIT.ai),
    )
  }

  const asked = state.questions.filter((q) => q.text.trim())
  const recorded = asked.filter((q) => state.talk[q.id]?.trim()).length
  const actions = asked.reduce(
    (sum, q) => sum + (state.school[q.id]?.trim() ? 1 : 0) + (state.home[q.id]?.trim() ? 1 : 0),
    0,
  )

  function share() {
    if (state.shared || recorded === 0 || wait.isBusy()) return
    logS2.shared(recorded, actions)
    wait.run('share', WAIT.send, () => patch({ shared: true }))
  }

  function start() {
    if (wait.isBusy()) return
    if (state.started) {
      patch({ step: 3 })
      return
    }
    wait.run('start', WAIT.send, () => patch({ started: true, step: 3 }))
  }

  let primary: ReactNode = null
  let footer: ReactNode
  if (state.step === 1) {
    primary = state.sent ? (
      <Primary onClick={() => goStep(2)}>다음: 상담 준비</Primary>
    ) : (
      <Primary disabled={!canSend || phase !== 'idle'} onClick={send}>
        <PendingLabel pending={phase !== 'idle'} label="학부모에게 보내기" pendingLabel="보내는 중…" />
      </Primary>
    )
    footer = (
      <Footer
        note={
          state.sent
            ? '학부모에게 보낸 내용이에요.'
            : pickedTopics.length === 0
              ? '이야기할 주제를 하나 이상 담아 주세요.'
              : emptyTopic
                ? '담은 주제마다 함께 보여 줄 자료를 하나 이상 골라 주세요.'
                : `주제 ${pickedTopics.length} · 자료 ${materialCount}`
        }
      >
        {primary}
      </Footer>
    )
  } else if (state.step === 2) {
    primary = (
      <Primary disabled={asked.length === 0} onClick={start}>
        <PendingLabel
          pending={wait.pending === 'start'}
          label={state.started ? '다음: 상담 기록' : '상담 시작'}
          pendingLabel="상담 여는 중…"
        />
      </Primary>
    )
    footer = (
      <Footer note={asked.length === 0 ? '질문을 하나 이상 적어 주세요.' : `질문 ${asked.length}개`}>
        <Secondary onClick={() => goStep(1)}>이전</Secondary>
        {primary}
      </Footer>
    )
  } else if (state.shared) {
    footer = null
  } else {
    primary = (
      <Primary disabled={recorded === 0} onClick={share}>
        <PendingLabel pending={wait.pending === 'share'} label="학부모와 공유" pendingLabel="공유하는 중…" />
      </Primary>
    )
    footer = (
      <Footer note={recorded === 0 ? '나눈 내용을 하나 이상 적어 주세요.' : `질문 ${asked.length}개 중 ${recorded}개 기록`}>
        <Secondary onClick={() => goStep(2)}>이전</Secondary>
        {primary}
      </Footer>
    )
  }

  let body: ReactNode
  if (phase === 'arrived') {
    body = <AiWorking character="emo-joy" title="학부모 답이 도착했어요" sub="AI가 상담 질문 카드를 정리하고 있어요." />
  } else if (state.shared) {
    body = (
      <div className="mx-auto flex max-w-[560px] flex-col items-center py-12 text-center">
        <Character name="emo-joy" size="xl" decorative />
        <h1 className="mt-4 text-[28px] font-extrabold tracking-[-0.02em]">학부모와 상담 기록을 공유했어요</h1>
        <Card tone="summary" className="mt-5 w-full text-left">
          <div className="text-[12.5px] font-bold text-muted">상담 요약</div>
          <div className="mt-1 text-lg leading-7 font-extrabold">{state.summary.headline}</div>
        </Card>
        <div className="mt-6">
          <TaskEnd current="/new/s2/teacher" />
        </div>
        <button type="button" onClick={() => patch({ shared: false })} className="mt-4 text-sm text-muted underline">
          상담 기록 다시 보기
        </button>
      </div>
    )
  } else {
    body = (
      <div className="flex flex-col gap-5">
        <PageHead title={HEAD[state.step].title} sub={HEAD[state.step].sub} action={primary} />
        {state.step === 1 ? (
          <SelectStep
            state={state}
            locked={state.sent}
            onPick={(id) =>
              setState((current) => ({
                ...current,
                picked: current.picked.includes(id) ? current.picked.filter((t) => t !== id) : [...current.picked, id],
              }))
            }
            onMaterial={(topicId, sheet) => {
              logS2.materialToggle()
              setState((current) => {
                const list = current.materials[topicId] ?? []
                const next = list.includes(sheet) ? list.filter((s) => s !== sheet) : [...list, sheet]
                return { ...current, materials: { ...current.materials, [topicId]: next } }
              })
            }}
            onAsk={(topicId, ask) =>
              setState((current) => {
                const list = current.asks[topicId] ?? []
                const next = list.includes(ask) ? list.filter((a) => a !== ask) : [...list, ask]
                return { ...current, asks: { ...current.asks, [topicId]: next } }
              })
            }
            onCreate={(title, materials) => {
              logS2.customTopic()
              setState((current) => {
                const id = `my-${Date.now()}`
                return {
                  ...current,
                  custom: [...current.custom, { id, title, materials }],
                  picked: [...current.picked, id],
                  materials: { ...current.materials, [id]: [...materials] },
                  asks: { ...current.asks, [id]: [] },
                }
              })
            }}
          />
        ) : state.step === 2 ? (
          <PrepStep
            state={state}
            locked={state.started}
            onQuestions={(questions) => patch({ questions })}
            onEdit={(id) => logS2.questionEdit(id)}
            onAdd={() => logS2.questionAdd()}
          />
        ) : (
          <RecordStep
            state={state}
            onSummary={(summary) => patch({ summary })}
            onSummaryEdit={() => logS2.summaryEdit()}
            onField={(field, id, text) =>
              setState((current) => ({ ...current, [field]: { ...current[field], [id]: text } }))
            }
            onNextCheck={(nextCheck) => patch({ nextCheck })}
          />
        )}
      </div>
    )
  }

  return (
    <TeacherChrome
      step={state.step}
      draftReady={state.sent}
      onStep={goStep}
      steps={STEPS}
      context={`${COUNSEL_INFO.title} · ${STUDENT.name}`}
      footer={phase === 'arrived' ? null : footer}
    >
      <StepFade stepKey={phase === 'arrived' ? 'arrived' : state.shared ? 'done' : String(state.step)}>{body}</StepFade>
    </TeacherChrome>
  )
}
