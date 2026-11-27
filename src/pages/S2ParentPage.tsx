import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, FileText, Send } from 'lucide-react'
import { COUNSEL_INFO, HOME_VIEW_LABELS } from '../data/mockS2.ts'
import { logS2 } from '../lib/logS2.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import PhoneFrame from '../parent/PhoneFrame.tsx'
import ItemsScreen from '../s2/parent/ItemsScreen.tsx'
import RecordScreen from '../s2/parent/RecordScreen.tsx'
import StageDots from '../s2/parent/StageDots.tsx'
import { ITEMS, initialParentState, isAnswered, isParentState, type ParentState } from '../s2/parent/state.ts'
import { S2_PARENT_KEY, loadS2, saveS2 } from '../s2/storage.ts'

export default function S2ParentPage() {
  const [state, setState] = useState<ParentState>(() => loadS2(S2_PARENT_KEY, initialParentState(), isParentState))

  useEffect(() => saveS2(S2_PARENT_KEY, state), [state])

  function patch(next: Partial<ParentState>) {
    setState((current) => ({ ...current, ...next }))
  }

  const answered = ITEMS.filter((entry) => isAnswered(state.answers[entry.item.id]))

  // 브라우저 뒤로가기는 앞 화면으로 돌아갑니다. 앞으로가기는 이미 보낸 뒤의 화면까지만 엽니다(완료 화면은 다시 보내야 열림).
  useStepHistory(state.screen, (target) => {
    const order = ['home', 'items', 'sent', 'record', 'done'] as const
    const to = order.indexOf(target as (typeof order)[number])
    if (to < 0 || to === 4) return
    if (to <= 1 || (answered.length > 0 && to <= 3)) patch({ screen: order[to] })
  })

  let screen
  if (state.screen === 'home') {
    screen = (
      <Centered>
        <article className="rounded-[18px] bg-card px-6 py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-point text-point-ink">
            <FileText className="h-7 w-7" aria-hidden />
          </div>
          <h1 className="mt-5 text-xl leading-snug font-bold">담임 선생님이 상담 전에 함께 볼 자료를 보냈습니다</h1>
          <div className="mt-5">
            <StageDots current={0} />
          </div>
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-base font-semibold">
            <CalendarDays className="h-4 w-4 text-accent" aria-hidden />
            상담 {COUNSEL_INFO.counselDateLabel}
          </p>
          <button
            type="button"
            onClick={() => patch({ screen: 'items' })}
            className="mt-6 w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            {answered.length > 0 ? '이어서 보기' : '자료 보기'}
          </button>
        </article>
        <Link to="/" className="mt-8 text-center text-base font-medium text-accent underline">
          처음으로
        </Link>
      </Centered>
    )
  } else if (state.screen === 'items') {
    screen = (
      <ItemsScreen
        index={state.index}
        answers={state.answers}
        onIndex={(index) => patch({ index })}
        onAnswer={(itemId, answer) =>
          setState((current) => ({ ...current, answers: { ...current.answers, [itemId]: answer } }))
        }
        onBack={() => patch({ screen: 'home' })}
        onSend={() => {
          if (answered.length === 0) return
          logS2.parentAnswered(answered.length)
          patch({ screen: 'sent' })
        }}
      />
    )
  } else if (state.screen === 'sent') {
    screen = (
      <div className="h-full overflow-y-auto">
        <div className="space-y-5 px-5 py-6">
          <StageDots current={1} />
          <div className="text-center">
            <Send className="mx-auto h-8 w-8 text-accent" aria-hidden />
            <h1 className="mt-3 text-xl font-bold">선생님께 보냈습니다</h1>
            <p className="mt-1 text-base text-muted">상담 {COUNSEL_INFO.counselDateLabel}에 이 내용을 함께 봅니다.</p>
          </div>
          <ul className="space-y-3">
            {answered.map((entry) => {
              const answer = state.answers[entry.item.id]
              return (
                <li key={entry.item.id} className="rounded-[18px] bg-card p-4">
                  <p className="line-clamp-2 text-base leading-7 text-muted">{entry.sentence?.text}</p>
                  <div className="mt-2 space-y-1 text-base leading-7">
                    {answer.homeView ? <p className="font-semibold">{HOME_VIEW_LABELS[answer.homeView]}</p> : null}
                    {answer.note.trim() ? <p>{answer.note.trim()}</p> : null}
                    {answer.question.trim() ? <p>궁금한 점: {answer.question.trim()}</p> : null}
                  </div>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            onClick={() => patch({ screen: 'record' })}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            상담을 마쳤어요
          </button>
        </div>
      </div>
    )
  } else if (state.screen === 'record') {
    screen = (
      <RecordScreen
        answers={state.answers}
        confirm={state.confirm}
        differText={state.differText}
        onConfirm={(confirm) => patch({ confirm })}
        onDiffer={(differText) => patch({ differText })}
        onSend={() => patch({ screen: 'done' })}
      />
    )
  } else {
    screen = (
      <Centered>
        <article className="rounded-[18px] bg-card px-6 py-8 text-center">
          <h1 className="text-xl font-bold">전달되었습니다</h1>
          <p className="mt-2 text-base text-muted">
            {state.confirm === 'differ' ? '적어 주신 내용을 선생님이 보고 기록을 보완합니다.' : '상담 기록을 확인했다고 선생님께 전했습니다.'}
          </p>
          <div className="mt-6">
            <TaskEnd current="/new/s2/parent" wide />
          </div>
        </article>
      </Centered>
    )
  }

  return (
    <PhoneFrame>{screen}</PhoneFrame>
  )
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex h-full flex-col justify-center px-6 py-8">{children}</div>
}
