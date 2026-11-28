import { useEffect, useState, type ReactNode } from 'react'
import { STUDENT_NAME, chipRequest, type ActivityId, type ChipId } from '../data/mockS3.ts'
import { bumpS3, logS3Confirmed } from '../lib/logS3.ts'
import { useStepHistory } from '../lib/useStepHistory.ts'
import AiPanel from '../s3/AiPanel.tsx'
import { matchChip, newId, respond, swapOutcome, undoPlan, type Outcome } from '../s3/chat.ts'
import ConfirmStep from '../s3/ConfirmStep.tsx'
import PlanStep from '../s3/PlanStep.tsx'
import { loadS3State, saveS3State, type ChatMsg, type S3State, type S3Step } from '../s3/state.ts'
import { PendingLabel, StepFade, usePending, WAIT } from '../ui/Loading.tsx'
import TeacherChrome, { ChromeFooter as Footer, ChromePrimary as Primary, ChromeSecondary as Secondary } from '../teacher/TeacherChrome.tsx'

const S3_STEPS = [
  { id: 1, label: 'AI와 계획 세우기' },
  { id: 2, label: '확정' },
] as const

const HEAD: Record<S3Step, { title: string; sub: string; primary: string }> = {
  1: {
    title: 'AI와 계획 세우기',
    sub: `반 전체 목표와 ${STUDENT_NAME}이 기록으로 AI가 지원을 추천했어요. 오른쪽 대화로 학급 사정에 맞게 바꿔요.`,
    primary: '이 계획으로 확정',
  },
  2: {
    title: '계획 확정',
    sub: '지금 시작할 지원과 더 준비할 조건, 학부모와 상의할 것을 확인하고 확정해요.',
    primary: '확정하고 마치기',
  },
}

function Head({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-5">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.02em]">{title}</h1>
        <p className="mt-1.5 text-[14.5px] text-muted">{sub}</p>
      </div>
      {action ? <div className="hidden shrink-0 md:block">{action}</div> : null}
    </div>
  )
}

export default function S3TeacherPage() {
  const [state, setState] = useState<S3State>(loadS3State)
  const { step, plan, changed, chat, done } = state
  // AI 답 대기(입력 중 말풍선)와 단계 이동 대기(버튼 안 점). 기다리는 동안 다시 눌러도 한 번만 처리합니다.
  const reply = usePending<'reply'>()
  const move = usePending<'next' | 'confirm'>()

  useEffect(() => saveS3State(state), [state])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step, done])

  // 브라우저 뒤로가기·앞으로가기를 단계 이동으로 받습니다. 확정 뒤는 'done'.
  useStepHistory(done ? 'done' : String(step), (view) => {
    if (view === 'done') return
    const next = Number(view)
    if (next === 1 || next === 2) goStep(next)
  })

  function goStep(next: S3Step) {
    if (move.isBusy()) return
    setState((current) => ({ ...current, step: next, done: false }))
  }

  /**
   * 요청은 바로 대화에 올리고, AI 답은 잠깐(입력 중 말풍선) 뒤에 붙입니다.
   * 답은 그때의 계획으로 계산합니다. 새 변경이 오면 아직 답하지 않은 앞 변경은 그대로 반영된 것으로 닫습니다.
   */
  function ask(userText: string | null, outcomeFor: (plan: S3State['plan']) => Outcome, log: () => void) {
    if (reply.isBusy()) return
    log()
    reply.run(
      'reply',
      WAIT.reply,
      () => apply(outcomeFor, null),
      () => {
        if (userText) setState((current) => ({ ...current, chat: [...current.chat, { id: newId(), role: 'user', text: userText }] }))
      },
    )
  }

  function apply(outcomeFor: (plan: S3State['plan']) => Outcome, userText: string | null) {
    setState((current) => {
      const outcome = outcomeFor(current.plan)
      const closed = outcome.undoable
        ? current.chat.map((msg): ChatMsg => (msg.role === 'ai' && msg.status === 'open' ? { ...msg, status: 'none' } : msg))
        : current.chat
      const added: ChatMsg[] = []
      if (userText) added.push({ id: newId(), role: 'user', text: userText })
      added.push({
        id: newId(),
        role: 'ai',
        reply: outcome.reply,
        activity: outcome.plan.activity,
        prev: outcome.undoable ? current.plan : null,
        status: outcome.undoable ? 'open' : 'none',
      })
      return { ...current, plan: outcome.plan, changed: outcome.changed.length > 0 ? outcome.changed : current.changed, chat: [...closed, ...added] }
    })
  }

  function askChip(chip: ChipId) {
    ask(chipRequest(chip, plan.slot), (current) => respond(current, chip), () => bumpS3('chipRequests'))
  }

  function askTyped(text: string) {
    const chip = matchChip(text)
    ask(text, (current) => respond(current, chip), () => {
      bumpS3('typedRequests')
      if (!chip) bumpS3('unmatched')
    })
  }

  function swap(id: ActivityId) {
    ask(null, (current) => swapOutcome(current, id), () => bumpS3('swaps'))
  }

  function setStatus(id: string, status: 'liked' | 'undone') {
    setState((current) => {
      const target = current.chat.find((msg) => msg.id === id)
      if (!target || target.role !== 'ai' || target.status !== 'open') return current
      return {
        ...current,
        plan: status === 'undone' && target.prev ? undoPlan(current.plan, target.prev) : current.plan,
        changed: status === 'undone' ? [] : current.changed,
        chat: current.chat.map((msg) => (msg.id === id ? { ...target, status } : msg)),
      }
    })
  }

  function toConfirm() {
    if (reply.isBusy()) return
    move.run('next', WAIT.send, () => setState((current) => ({ ...current, step: 2, done: false })))
  }

  function confirm() {
    if (move.isBusy()) return
    logS3Confirmed()
    move.run('confirm', WAIT.send, () => setState((current) => ({ ...current, step: 2, done: true })))
  }

  const head = HEAD[step]
  const primaryAction = step === 1 ? toConfirm : confirm
  const primary = done ? null : (
    <Primary onClick={primaryAction}>
      <PendingLabel pending={move.pending !== null} label={head.primary} pendingLabel={step === 1 ? '계획 정리하는 중…' : '확정하는 중…'} />
    </Primary>
  )

  const footer = done ? null : (
    <Footer>
      {step === 2 ? <Secondary onClick={() => goStep(1)}>이전</Secondary> : null}
      {primary}
    </Footer>
  )

  return (
    <TeacherChrome
      step={step}
      draftReady
      onStep={(next) => goStep(next === 2 ? 2 : 1)}
      steps={S3_STEPS}
      context={`개별 지원 준비 · ${STUDENT_NAME}`}
      footer={footer}
    >
      <Head title={done ? '계획을 확정했어요' : head.title} sub={done ? '확정한 계획이에요. 다음 과업으로 넘어가도 돼요.' : head.sub} action={primary} />
      <StepFade stepKey={done ? 'done' : String(step)}>
      {step === 1 ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <PlanStep plan={plan} changed={changed} onSwap={swap} />
          <AiPanel
            chat={chat}
            typing={reply.pending !== null}
            onChip={askChip}
            onType={askTyped}
            onLike={(id) => {
              bumpS3('likes')
              setStatus(id, 'liked')
            }}
            onUndo={(id) => {
              bumpS3('undos')
              setStatus(id, 'undone')
            }}
          />
        </div>
      ) : (
        <ConfirmStep plan={plan} done={done} />
      )}
      </StepFade>
    </TeacherChrome>
  )
}
