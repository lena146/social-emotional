import { useEffect, useState } from 'react'
import { logS2 } from '../lib/logS2.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import PhoneFrame from '../parent/PhoneFrame.tsx'
import { HistoryScreen, NoticeScreen, RecordScreen, SentScreen } from '../s2/parent/screens.tsx'
import { SCREENS, S2_PARENT_V4_KEY, answeredCount, initialParentState, isParentState, type ParentState, type Screen } from '../s2/parent/state.ts'
import { loadS2, saveS2 } from '../s2/storage.ts'
import { Character } from '../ui/index.ts'
import { StepFade, usePending, WAIT } from '../ui/Loading.tsx'

/**
 * 학부모 「상담」 탭 (과업 #2, v0.4).
 * 2-3 상담 안내 · 미리 답하기 → 보내기 → 보낸 뒤 → 2-7 상담 기록 모음 → 2-6 상담일지 공유본 → 확인했어요.
 * 학부모 쪽 고정 예시 데이터만 쓰고, 교사 화면이 저장한 값은 읽지 않습니다.
 */
export default function S2ParentPage() {
  const [state, setState] = useState<ParentState>(() => loadS2(S2_PARENT_V4_KEY, initialParentState(), isParentState))
  // 보내기·확인했어요: 누른 순간 로그, 잠깐 뒤 다음 화면. 기다리는 동안 다른 이동은 막습니다.
  const wait = usePending<'send' | 'confirm'>()

  useEffect(() => {
    saveS2(S2_PARENT_V4_KEY, state)
  }, [state])

  function patch(next: Partial<ParentState>) {
    if (wait.isBusy() && next.screen) return
    setState((current) => ({ ...current, ...next }))
  }

  const answered = answeredCount(state)

  // 브라우저 뒤로가기는 앞 화면으로. 완료 화면은 다시 눌러야 열립니다.
  useStepHistory(state.screen, (target) => {
    const to = SCREENS.indexOf(target as Screen)
    if (to < 0 || target === 'done') return
    patch({ screen: target as Screen })
  })

  let screen
  if (state.screen === 'notice') {
    screen = (
      <NoticeScreen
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
    screen = <SentScreen state={state} onBack={() => patch({ screen: 'notice' })} onNext={() => patch({ screen: 'history' })} />
  } else if (state.screen === 'history') {
    screen = (
      <HistoryScreen
        addedCount={state.notes.length}
        onBack={() => patch({ screen: 'sent' })}
        onOpen={() => patch({ screen: 'record', tab: 'summary' })}
      />
    )
  } else if (state.screen === 'record') {
    screen = (
      <RecordScreen
        state={state}
        onChange={patch}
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
        <p className="mt-1 text-[14.3px] text-muted">「집에서 함께 해 볼 것」은 「상담 기록」에서 언제든 다시 볼 수 있어요.</p>
        <button
          type="button"
          onClick={() => patch({ screen: 'history' })}
          className="mx-auto mt-3 py-1 text-[14.3px] font-semibold text-ink underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          상담 기록으로
        </button>
        <div className="mt-4">
          <TaskEnd current="/new/s2/parent" wide />
        </div>
      </div>
    )
  }

  // 아래 탭 막대: 상담 탭의 첫 화면(안내)·기록 모음·마친 화면에서 보입니다. 공유본 자세히 보기에서는 숨깁니다.
  const showTab = state.screen !== 'record'
  return (
    <PhoneFrame tab={showTab ? 'counsel' : undefined}>
      <StepFade stepKey={state.screen} className="h-full">
        {screen}
      </StepFade>
    </PhoneFrame>
  )
}
