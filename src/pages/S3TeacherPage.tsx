import { useEffect, useRef, useState } from 'react'
import { bumpS3, logS3Confirmed } from '../lib/logS3.ts'
import { useStepHistory } from '../lib/useStepHistory.ts'
import ActivityStep from '../s3/ActivityStep.tsx'
import ConfirmStep from '../s3/ConfirmStep.tsx'
import GoalStep from '../s3/GoalStep.tsx'
import { activitiesFor, adjustsOf, loadS3State, saveS3State, type S3State, type S3Step } from '../s3/state.ts'
import {
  CLASS_INFO,
  CUSTOM_GOAL_REASON,
  GOALS,
  LIBRARY_ACTIVITIES,
  MORNING_TO_CLOSING,
  RESUGGEST_MORE,
  RESUGGEST_TIME_WORDS,
  STUDENT_BY_ID,
} from '../s3/v04.ts'
import { PendingLabel, StepFade, usePending, WAIT } from '../ui/Loading.tsx'
import { StepHead } from '../teacher/parts.tsx'
import TeacherChrome, { ChromeFooter as Footer, ChromePrimary as Primary, ChromeSecondary as Secondary } from '../teacher/TeacherChrome.tsx'

const S3_STEPS = [
  { id: 1, label: '목표 정하기' },
  { id: 2, label: '활동 고르기' },
  { id: 3, label: '계획 확정' },
] as const

const HEAD: Record<S3Step, { title: string; sub: string; primary: string; pending: string }> = {
  1: {
    title: '10월 사회정서학습 목표 정하기',
    sub: '우리 반 10월 기록을 바탕으로 학급 공동 목표를 정하고, 따로 목표가 필요한 학생을 체크해요.',
    primary: '활동 고르기',
    pending: '활동 제안 받는 중…',
  },
  2: {
    title: '목표에 맞는 활동 고르기',
    sub: '학급 목표에는 반 전체 활동을, 개별 목표에는 학급 활동 안에서 할 조정을 골라요. 제안마다 까닭을 함께 봐요.',
    primary: '계획 확정으로',
    pending: '계획서 만드는 중…',
  },
  3: {
    title: '10월 사회정서학습 계획',
    sub: '학급 전체 계획과 개별 학생 계획을 한 장으로 모았어요. 읽어 보고 확정해요.',
    primary: '확정하고 마치기',
    pending: '확정하는 중…',
  },
}

/** 「✦ 다시 제안받기」 각본: 시간 이야기면 아침 활동을 종례로 바꾸고, 아니면 다음 제안을 하나 더. */
function resuggestOutcome(current: S3State, text: string): { next: S3State; note: string } {
  const timeAsk = RESUGGEST_TIME_WORDS.some((word) => text.includes(word))
  if (timeAsk) {
    const index = current.list.findIndex((a) => MORNING_TO_CLOSING[a.id])
    if (index >= 0) {
      const from = current.list[index]
      const to = MORNING_TO_CLOSING[from.id]
      const list = [...current.list]
      list[index] = to
      const picked = current.picked.includes(from.id) ? [...current.picked.filter((id) => id !== from.id), to.id] : current.picked
      return {
        next: { ...current, list, picked, fresh: [...current.fresh, to.id] },
        note: `✦ 「${from.title}」를 「${to.title}」로 바꿨어요. 나머지 활동은 그대로예요.`,
      }
    }
  }
  const more = RESUGGEST_MORE[current.goal].find((a) => !current.list.some((x) => x.id === a.id))
  if (!more) return { next: current, note: '✦ 지금 기록으로는 더 제안할 활동이 없어요. 「+ 학급 자료실에서 더 찾기」로 찾아보세요.' }
  return {
    next: { ...current, list: [...current.list, more], fresh: [...current.fresh, more.id] },
    note: `✦ 「${more.title}」를 새로 제안했어요. 고르면 계획에 들어가요.`,
  }
}

function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export default function S3TeacherPage() {
  const [state, setState] = useState<S3State>(loadS3State)
  const [suggestNote, setSuggestNote] = useState<string | null>(null)
  const { step, done } = state
  const move = usePending<'next' | 'confirm'>()
  const library = usePending<'library'>()
  const suggest = usePending<'suggest'>()
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    saveS3State(state)
  }, [state])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step, done])

  useStepHistory(done ? 'done' : String(step), (view) => {
    if (view === 'done') return
    const next = Number(view)
    if (next === 1 || next === 2 || next === 3) goStep(next)
  })

  /** 목표가 바뀌었으면 3-2 목록을 그 목표의 제안으로 새로 채웁니다. */
  function withList(current: S3State): S3State {
    if (current.listGoal === current.goal) return current
    const { list, picked } = activitiesFor(current.goal)
    return { ...current, listGoal: current.goal, list, picked, libraryFound: false, fresh: [] }
  }

  function goStep(next: S3Step) {
    if (move.isBusy()) return
    setSuggestNote(null)
    setState((current) => withList({ ...current, step: next, done: false }))
  }

  // ---------- 3-1 ----------
  function setGoal(goal: S3State['goal']) {
    bumpS3('goalChanges')
    setState((current) => {
      const { reason: _drop, ...edits } = current.edits
      void _drop
      return { ...current, goal, edits }
    })
  }

  function setCustomGoal(text: string) {
    bumpS3('customGoals')
    setState((current) => {
      const { reason: _drop, ...edits } = current.edits
      void _drop
      return { ...current, goal: 'custom', customGoal: text, edits }
    })
  }

  function toggleStudent(id: string) {
    bumpS3('studentToggles')
    setState((current) => {
      const adjustPicks = current.adjustPicks[id]
        ? current.adjustPicks
        : { ...current.adjustPicks, [id]: adjustsOf(id).filter((a) => a.picked).map((a) => a.id) }
      return { ...current, checked: toggle(current.checked, id), adjustPicks }
    })
  }

  function typeGoal(id: string, text: string) {
    setState((current) => ({ ...current, typedGoals: { ...current.typedGoals, [id]: text } }))
  }

  // ---------- 3-2 ----------
  function pick(id: string) {
    bumpS3('activityToggles')
    setState((current) => ({ ...current, picked: toggle(current.picked, id) }))
  }

  function adjust(studentId: string, adjustId: string) {
    bumpS3('adjustToggles')
    setState((current) => {
      const { [`adjust:${studentId}`]: _drop, ...edits } = current.edits
      void _drop
      return { ...current, adjustPicks: { ...current.adjustPicks, [studentId]: toggle(current.adjustPicks[studentId] ?? [], adjustId) }, edits }
    })
  }

  function findLibrary() {
    if (library.isBusy()) return
    bumpS3('libraryFinds')
    library.run('library', WAIT.ai, () =>
      setState((current) => {
        const add = LIBRARY_ACTIVITIES.filter((a) => !current.list.some((x) => x.id === a.id))
        return { ...current, list: [...current.list, ...add], libraryFound: true, fresh: [...current.fresh, ...add.map((a) => a.id)] }
      }),
    )
  }

  function resuggest(text: string) {
    if (suggest.isBusy()) return
    bumpS3('resuggests')
    setSuggestNote(null)
    suggest.run('suggest', WAIT.reply, () => {
      const { next: updated, note } = resuggestOutcome(stateRef.current, text)
      setState(updated)
      setSuggestNote(note)
    })
  }

  // ---------- 3-3 ----------
  function editDoc(key: string, text: string) {
    bumpS3('docEdits')
    setState((current) => ({ ...current, edits: { ...current.edits, [key]: text } }))
  }

  function next() {
    if (move.isBusy() || suggest.isBusy() || library.isBusy()) return
    const to = (step + 1) as S3Step
    move.run('next', WAIT.send, () => {
      setSuggestNote(null)
      setState((current) => withList({ ...current, step: to, done: false }))
    })
  }

  function confirm() {
    if (move.isBusy()) return
    logS3Confirmed()
    move.run('confirm', WAIT.send, () => setState((current) => ({ ...current, step: 3, done: true })))
  }

  const goal = GOALS.find((g) => g.id === state.goal)
  const goalTitle = goal?.title ?? state.customGoal ?? ''
  const goalArea = goal?.area ?? null
  const goalReason = goal?.reason ?? CUSTOM_GOAL_REASON
  // 체크했지만 개별 목표를 아직 쓰지 않은 학생 (제안 없는 학생)
  const missing = state.checked.filter((id) => !STUDENT_BY_ID.get(id)?.goal && !state.typedGoals[id]?.trim())

  const head = HEAD[step]
  const primary = done ? null : (
    <Primary onClick={step === 3 ? confirm : next}>
      <PendingLabel pending={move.pending !== null} label={head.primary} pendingLabel={head.pending} />
    </Primary>
  )

  const footer = done ? null : (
    <Footer
      note={
        step === 1 && missing.length > 0
          ? `${missing.map((id) => STUDENT_BY_ID.get(id)?.name).join(', ')}의 개별 목표를 아직 쓰지 않았어요. 3단계 계획서에서도 고칠 수 있어요.`
          : undefined
      }
    >
      {step > 1 ? <Secondary onClick={() => goStep((step - 1) as S3Step)}>이전</Secondary> : null}
      {primary}
    </Footer>
  )

  return (
    <TeacherChrome step={step} draftReady onStep={(n) => goStep(n === 3 ? 3 : n === 2 ? 2 : 1)} steps={S3_STEPS} context={CLASS_INFO.context} footer={footer}>
      <StepHead
        title={done ? '계획을 확정했어요' : head.title}
        sub={done ? '확정한 계획이에요. 학급 계획은 주간 수업 계획에, 개별 계획은 학생 기록에 이어져요.' : head.sub}
        action={primary}
      />
      <StepFade stepKey={done ? 'done' : String(step)}>
        {step === 1 ? (
          <GoalStep state={state} onGoal={setGoal} onCustomGoal={setCustomGoal} onToggleStudent={toggleStudent} onTypeGoal={typeGoal} />
        ) : step === 2 ? (
          <ActivityStep
            state={state}
            goalTitle={goalTitle}
            goalArea={goalArea}
            libraryPending={library.pending !== null}
            suggestPending={suggest.pending !== null}
            suggestNote={suggestNote}
            onPick={pick}
            onAdjust={adjust}
            onLibrary={findLibrary}
            onResuggest={resuggest}
            onMaterial={() => bumpS3('materialViews')}
          />
        ) : (
          <ConfirmStep state={state} goalTitle={goalTitle} goalArea={goalArea} goalReason={goalReason} onEdit={editDoc} confirmAction={primary} />
        )}
      </StepFade>
    </TeacherChrome>
  )
}
