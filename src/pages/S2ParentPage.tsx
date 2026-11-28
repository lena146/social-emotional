import { useEffect, useState } from 'react'
import { logS2 } from '../lib/logS2.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import PhoneFrame from '../parent/PhoneFrame.tsx'
import { HistoryScreen, ItemsScreen, RecordScreen, SentScreen } from '../s2/parent/screens.tsx'
import { SCREENS, answeredCount, initialParentState, isParentState, type ParentState, type Screen } from '../s2/parent/state.ts'
import { S2_PARENT_KEY, loadS2, saveS2 } from '../s2/storage.ts'
import { Character } from '../ui/index.ts'
import { StepFade, usePending, WAIT } from '../ui/Loading.tsx'

export default function S2ParentPage() {
  const [state, setState] = useState<ParentState>(() => loadS2(S2_PARENT_KEY, initialParentState(), isParentState))
  // 답 보내기·확인했어요: 누른 순간 로그, 잠깐 뒤 다음 화면. 기다리는 동안 다른 이동은 막습니다.
  const wait = usePending<'send' | 'confirm'>()

  useEffect(() => {
    saveS2(S2_PARENT_KEY, state)
  }, [state])

  function patch(next: Partial<ParentState>) {
    if (wait.isBusy() && next.screen) return
    setState((current) => ({ ...current, ...next }))
  }

  const answered = answeredCount(state)

  // 브라우저 뒤로가기는 앞 화면으로 돌아갑니다. 앞으로가기는 답을 보낸 뒤의 화면까지만 엽니다(완료 화면은 다시 눌러야 열림).
  useStepHistory(state.screen, (target) => {
    const to = SCREENS.indexOf(target as Screen)
    if (to < 0 || target === 'done') return
    if (to === 0 || answered > 0) patch({ screen: target as Screen })
  })

  let screen
  if (state.screen === 'items') {
    screen = (
      <ItemsScreen
        state={state}
        onChange={patch}
        pending={wait.pending === 'send'}
        onSend={() => {
          if (answered === 0 || wait.isBusy()) return
          logS2.parentAnswered(answered)
          wait.run('send', WAIT.send, () => patch({ screen: 'sent' }))
        }}
      />
    )
  } else if (state.screen === 'sent') {
    screen = <SentScreen state={state} onBack={() => patch({ screen: 'items' })} onNext={() => patch({ screen: 'history' })} />
  } else if (state.screen === 'history') {
    screen = <HistoryScreen onBack={() => patch({ screen: 'sent' })} onOpen={() => patch({ screen: 'record', tab: 'summary' })} />
  } else if (state.screen === 'record') {
    screen = (
      <RecordScreen
        state={state}
        onTab={(tab) => {
          if (tab !== state.tab && tab !== 'summary') logS2.parentTab(tab)
          patch({ tab })
        }}
        onBack={() => patch({ screen: 'history' })}
        pending={wait.pending === 'confirm'}
        onConfirm={() => wait.run('confirm', WAIT.send, () => patch({ screen: 'done' }))}
      />
    )
  } else {
    screen = (
      <div className="flex h-full flex-col justify-center bg-white px-6 py-8 text-center">
        <Character name="emo-joy" size="lg" className="mx-auto" decorative />
        <h1 className="mt-4 text-xl font-extrabold">선생님께 확인했다고 전했어요</h1>
        <p className="mt-1 text-[14px] text-muted">정한 일은 「할 일」에서 언제든 다시 볼 수 있어요.</p>
        <div className="mt-6">
          <TaskEnd current="/new/s2/parent" wide />
        </div>
      </div>
    )
  }

  return (
    <PhoneFrame tab={state.screen === 'history' || state.screen === 'done' || state.screen === 'items' ? 'counsel' : undefined}>
      <StepFade stepKey={state.screen} className="h-full">
        {screen}
      </StepFade>
    </PhoneFrame>
  )
}
