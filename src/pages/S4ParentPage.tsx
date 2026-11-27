import { useEffect, useRef, useState } from 'react'
import { PRACTICE_CARDS, LOOK_QUESTIONS, REFLECT_QUESTIONS, teacherQuestionDraft } from '../data/mockS4.ts'
import { recordLookAnswered, recordReflectAnswered, recordTeacherQuestion } from '../lib/logS4.ts'
import { ChooseStep, DoneStep, FirstWordStep, NextStep, ReactionStep, ReflectStep } from '../s4/Steps.tsx'
import { STEP_LABELS, countAnswered, loadS4State, saveS4State, type S4State, type S4Step } from '../s4/state.ts'
import { PrimaryButton, S4Phone, Screen } from '../s4/ui.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'

function onlyKnown(answers: Record<string, string>, ids: string[]) {
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.includes(id)))
}

export default function S4ParentPage() {
  const [state, setState] = useState<S4State>(() => loadS4State())
  const scrollRef = useRef<HTMLDivElement>(null)
  const card = PRACTICE_CARDS.find((item) => item.id === state.cardId)

  useEffect(() => {
    saveS4State(state)
  }, [state])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [state.step])

  // 브라우저 뒤로가기는 앞 단계로 돌아갑니다(앞으로가기로 단계를 건너뛰지는 않습니다).
  useStepHistory(String(state.step), (target) => {
    const to = Number(target)
    if (Number.isInteger(to) && to >= 0 && to < state.step) go(to as S4Step)
  })

  function patch(change: Partial<S4State>) {
    setState((current) => ({ ...current, ...change }))
  }

  function go(step: S4Step) {
    setState((current) => (current.step === step ? current : { ...current, step }))
  }

  function finish() {
    const question = (state.teacherQuestion ?? teacherQuestionDraft(card)).trim()
    const saveQuestion = state.askTeacher && question.length > 0
    if (saveQuestion) recordTeacherQuestion(question !== teacherQuestionDraft(card).trim())
    setState((current) => ({ ...current, teacherSaved: saveQuestion, step: 5 }))
  }

  const { step } = state
  const back = step > 0 && step < 5 ? () => go((step - 1) as S4Step) : undefined
  const question = state.teacherQuestion ?? teacherQuestionDraft(card)

  let body
  let footer
  switch (step) {
    case 0:
      body = <ChooseStep state={state} patch={patch} />
      footer = (
        <PrimaryButton disabled={!state.cardId} onClick={() => go(1)}>
          이 실천으로 정하기
        </PrimaryButton>
      )
      break
    case 1:
      body = <FirstWordStep state={state} patch={patch} card={card} />
      footer = (
        <PrimaryButton
          disabled={!state.firstWord.trim()}
          onClick={() => {
            recordLookAnswered(countAnswered(onlyKnown(state.lookAnswers, LOOK_QUESTIONS.map((q) => q.id))))
            go(2)
          }}
        >
          첫마디 정하기
        </PrimaryButton>
      )
      break
    case 2:
      body = <ReactionStep state={state} patch={patch} />
      footer = (
        <PrimaryButton disabled={!state.seen.trim()} onClick={() => go(3)}>
          반응 남기기
        </PrimaryButton>
      )
      break
    case 3:
      body = <ReflectStep state={state} patch={patch} card={card} />
      footer = (
        <PrimaryButton
          onClick={() => {
            recordReflectAnswered(countAnswered(onlyKnown(state.reflectAnswers, REFLECT_QUESTIONS.map((q) => q.id))))
            go(4)
          }}
        >
          다음 정하기
        </PrimaryButton>
      )
      break
    case 4:
      body = <NextStep state={state} patch={patch} card={card} />
      footer = (
        <PrimaryButton disabled={!state.next.next.trim() || (state.askTeacher && !question.trim())} onClick={finish}>
          정리 마치기
        </PrimaryButton>
      )
      break
    default:
      body = <DoneStep state={state} card={card} />
  }

  return (
    <S4Phone>
      <Screen
        step={Math.min(step, STEP_LABELS.length - 1)}
        total={step === 5 ? 0 : STEP_LABELS.length}
        label={step === 5 ? '완료' : STEP_LABELS[step]}
        onBack={back}
        footer={footer}
        scrollRef={scrollRef}
      >
        {body}
      </Screen>
    </S4Phone>
  )
}
