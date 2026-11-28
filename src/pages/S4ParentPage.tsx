import { useEffect, useRef, useState } from 'react'
import { NEXT_PRACTICES, REACTIONS, SCENES } from '../data/mockS4.ts'
import { updateS4Log } from '../lib/logS4.ts'
import { useStepHistory } from '../lib/useStepHistory.ts'
import { ChooseStep, DoneStep, NextStep, ReactionStep, ReflectStep } from '../s4/Steps.tsx'
import { STEP_TITLES, defaultNextIndex, loadS4State, saveS4State, type S4State, type S4Step } from '../s4/state.ts'
import { PrimaryButton, S4Phone, Screen } from '../s4/ui.tsx'
import { AiWorking, StepFade, usePending, WAIT } from '../ui/Loading.tsx'

export default function S4ParentPage() {
  const [state, setState] = useState<S4State>(() => loadS4State())
  const scrollRef = useRef<HTMLDivElement>(null)
  const { step } = state
  // 남기기·이대로 정하기는 버튼 안 점, 다음 정하기는 AI가 정리하는 카드. 로그는 누른 순간에 남깁니다.
  const wait = usePending<'save' | 'ai' | 'finish'>()

  useEffect(() => {
    saveS4State(state)
  }, [state])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [step])

  // 브라우저 뒤로가기는 앞 단계로 돌아갑니다(앞으로가기로 단계를 건너뛰지는 않습니다).
  useStepHistory(String(step), (target) => {
    const to = Number(target)
    if (Number.isInteger(to) && to >= 0 && to < step) go(to as S4Step)
  })

  function patch(change: Partial<S4State>) {
    setState((current) => ({ ...current, ...change }))
  }

  function go(next: S4Step) {
    if (wait.isBusy()) return
    setState((current) => (current.step === next ? current : { ...current, step: next }))
  }

  function swapNext() {
    updateS4Log((log) => ({ nextSwaps: log.nextSwaps + 1 }))
    setState((current) => ({ ...current, nextIndex: ((current.nextIndex ?? defaultNextIndex(current.scene)) + 1) % NEXT_PRACTICES.length }))
  }

  function finish() {
    if (wait.isBusy()) return
    const saved = state.askTeacher && state.teacherQuestion.trim().length > 0
    updateS4Log(() => ({ picks: state.picks.length, teacherQuestionSaved: saved, finished: true }))
    wait.run('finish', WAIT.send, () => go(4))
  }

  let body
  let footer
  switch (step) {
    case 0:
      body = <ChooseStep state={state} patch={patch} />
      footer = (
        <PrimaryButton
          disabled={!state.scene}
          onClick={() => {
            updateS4Log(() => ({ scene: SCENES.find((scene) => scene.id === state.scene)?.title ?? '' }))
            go(1)
          }}
        >
          이 실천으로 정하기
        </PrimaryButton>
      )
      break
    case 1:
      body = <ReactionStep state={state} patch={patch} />
      footer = (
        <PrimaryButton
          disabled={!state.reaction}
          pending={wait.pending === 'save' ? '남기는 중…' : null}
          onClick={() => {
            if (wait.isBusy()) return
            const reaction = REACTIONS.find((item) => item.id === state.reaction)
            const words = state.reaction !== 'skipped' && state.childWords.trim().length > 0
            updateS4Log(() => ({ reaction: reaction?.label ?? '', childWords: words }))
            wait.run('save', WAIT.send, () => go(2))
          }}
        >
          남기기
        </PrimaryButton>
      )
      break
    case 2:
      body =
        wait.pending === 'ai' ? (
          <AiWorking compact title="AI가 이번 주를 정리하고 있어요" sub="남긴 반응으로 다음 실천을 고르는 중이에요." />
        ) : (
          <ReflectStep state={state} patch={patch} />
        )
      footer = (
        <PrimaryButton
          pending={wait.pending === 'ai' ? '정리하는 중…' : null}
          onClick={() => {
            if (wait.isBusy()) return
            updateS4Log(() => ({ reflectAnswered: state.reflect.trim().length > 0 }))
            wait.run('ai', WAIT.ai, () => go(3))
          }}
        >
          다음 정하기
        </PrimaryButton>
      )
      break
    case 3:
      body = <NextStep state={state} patch={patch} onSwap={swapNext} />
      footer = (
        <PrimaryButton
          disabled={state.askTeacher && !state.teacherQuestion.trim()}
          pending={wait.pending === 'finish' ? '정하는 중…' : null}
          onClick={finish}
        >
          이대로 정하기
        </PrimaryButton>
      )
      break
    default:
      body = <DoneStep state={state} />
  }

  return (
    <S4Phone tabs={step === 0 || step === 4}>
      <Screen
        title={step === 4 ? '완료' : STEP_TITLES[step]}
        count={step < 4 ? `${step + 1} / ${STEP_TITLES.length}` : undefined}
        onBack={step > 0 && step < 4 ? () => go((step - 1) as S4Step) : undefined}
        footer={footer}
        scrollRef={scrollRef}
      >
        <StepFade stepKey={wait.pending === 'ai' ? 'ai' : String(step)} className="flex flex-col gap-3">
          {body}
        </StepFade>
      </Screen>
    </S4Phone>
  )
}
