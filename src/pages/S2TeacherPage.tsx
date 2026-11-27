import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SHARED_ITEM_RANGE } from '../data/mockS2.ts'
import { logS2 } from '../lib/logS2.ts'
import { S2SourceProvider } from '../s2/SourceTags.tsx'
import { S2_TEACHER_KEY, loadS2, saveS2 } from '../s2/storage.ts'
import PrepStep from '../s2/teacher/PrepStep.tsx'
import RecordStep from '../s2/teacher/RecordStep.tsx'
import SelectStep from '../s2/teacher/SelectStep.tsx'
import { initialTeacherState, isTeacherState, type TeacherState } from '../s2/teacher/state.ts'
import { useStepHistory } from '../lib/useStepHistory.ts'
import TeacherChrome, { ChromeFooter as Footer, ChromePrimary as Primary, ChromeSecondary as Secondary } from '../teacher/TeacherChrome.tsx'

const STEPS = [
  { id: 1, label: '함께 볼 자료' },
  { id: 2, label: '상담 준비' },
  { id: 3, label: '상담 기록' },
] as const

type Phase = 'idle' | 'sending' | 'arrived'

export default function S2TeacherPage() {
  const [state, setState] = useState<TeacherState>(() =>
    loadS2(S2_TEACHER_KEY, initialTeacherState(), isTeacherState),
  )
  const [phase, setPhase] = useState<Phase>('idle')
  const timers = useRef<number[]>([])

  useEffect(() => saveS2(S2_TEACHER_KEY, state), [state])
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])
  useEffect(() => window.scrollTo(0, 0), [state.step, state.prepTab, state.recordTab, state.shared])

  // 브라우저 뒤로가기·앞으로가기를 화면 안 단계 이동으로 받습니다.
  const view = state.shared
    ? 'done'
    : state.step === 1
      ? '1'
      : state.step === 2
        ? `2-${state.prepTab}`
        : `3-${state.recordTab}`
  useStepHistory(view, (target) => {
    if (phase !== 'idle' || target === 'done') return
    const [stepText, tab] = target.split('-')
    const step = Number(stepText)
    if (step === 1) patch({ step: 1, shared: false })
    else if (step === 2 && state.sent && (tab === 'summary' || tab === 'questions')) patch({ step: 2, prepTab: tab, shared: false })
    else if (step === 3 && state.confirmed && (tab === 'memo' || tab === 'share')) patch({ step: 3, recordTab: tab, shared: false })
  })

  function patch(next: Partial<TeacherState>) {
    setState((current) => ({ ...current, ...next }))
  }

  function goStep(step: number) {
    if (phase !== 'idle') return
    if (step === 1 || (step === 2 && state.sent) || (step === 3 && state.confirmed)) {
      patch({ step: step as TeacherState['step'] })
    }
  }

  function send() {
    if (phase !== 'idle' || state.sent || state.selected.length === 0) return
    setPhase('sending')
    timers.current.push(
      window.setTimeout(() => {
        setPhase('arrived')
        patch({ sent: true })
      }, 2000),
      window.setTimeout(() => {
        setPhase('idle')
        patch({ step: 2, prepTab: 'summary' })
      }, 3400),
    )
  }

  const confirmedQuestions = state.questions.filter((q) => q.selected && q.text.trim())
  const memoCount = confirmedQuestions.filter((q) => state.memo[q.id]?.trim()).length
  const count = state.selected.length
  const inRange = count >= SHARED_ITEM_RANGE.min && count <= SHARED_ITEM_RANGE.max

  let footer: ReactNode
  if (state.step === 1) {
    footer = state.sent ? (
      <Footer note="학부모에게 보낸 자료입니다.">
        <Primary onClick={() => goStep(2)}>다음: 상담 준비</Primary>
      </Footer>
    ) : (
      <Footer
        note={
          count === 0
            ? '함께 볼 문장을 골라 주세요.'
            : inRange
              ? `고른 자료 ${count}개`
              : `고른 자료 ${count}개 · ${SHARED_ITEM_RANGE.min}~${SHARED_ITEM_RANGE.max}개를 권장합니다.`
        }
      >
        <Primary disabled={count === 0 || phase !== 'idle'} onClick={send}>
          {phase === 'idle' ? '학부모에게 보내기' : '보내는 중…'}
        </Primary>
      </Footer>
    )
  } else if (state.step === 2) {
    footer =
      state.prepTab === 'summary' ? (
        <Footer note="요약 문장을 누르면 연결된 학교 기록과 학부모 입력이 강조됩니다.">
          <Secondary onClick={() => goStep(1)}>이전</Secondary>
          <Primary onClick={() => patch({ prepTab: 'questions' })}>다음: 질문 초안 고치기</Primary>
        </Footer>
      ) : state.confirmed ? (
        <Footer note={`확정한 질문 ${confirmedQuestions.length}개`}>
          <Secondary onClick={() => patch({ prepTab: 'summary' })}>이전</Secondary>
          <Primary onClick={() => goStep(3)}>다음: 상담 기록</Primary>
        </Footer>
      ) : (
        <Footer note={confirmedQuestions.length === 0 ? '질문을 하나 이상 골라 주세요.' : `고른 질문 ${confirmedQuestions.length}개`}>
          <Secondary onClick={() => patch({ prepTab: 'summary' })}>이전</Secondary>
          <Primary
            disabled={confirmedQuestions.length === 0}
            onClick={() => patch({ confirmed: true, step: 3, recordTab: 'memo' })}
          >
            상담 질문 확정
          </Primary>
        </Footer>
      )
  } else if (state.shared) {
    footer = null
  } else if (state.recordTab === 'memo') {
    footer = (
      <Footer note={memoCount === 0 ? '나눈 내용을 하나 이상 적어 주세요.' : `나눈 내용 ${memoCount}/${confirmedQuestions.length}개 적음`}>
        <Secondary onClick={() => goStep(2)}>이전</Secondary>
        <Primary disabled={memoCount === 0} onClick={() => patch({ recordTab: 'share' })}>
          다음: 정한 일 적기
        </Primary>
      </Footer>
    )
  } else {
    const hasAction = [...state.schoolActions, ...state.homeActions].some((row) => row.trim())
    footer = (
      <Footer note={hasAction ? '공유하면 학부모가 기록과 연결된 출처를 함께 봅니다.' : '정한 일을 한 줄 이상 적어 주세요.'}>
        <Secondary onClick={() => patch({ recordTab: 'memo' })}>이전</Secondary>
        <Primary
          disabled={memoCount === 0 || !hasAction}
          onClick={() => {
            if (state.shared || !hasAction) return
            logS2.memoCount(memoCount)
            patch({
              shared: true,
              schoolActions: cleanRows(state.schoolActions),
              homeActions: cleanRows(state.homeActions),
              nextCheck: state.nextCheck.trim(),
            })
          }}
        >
          학부모에게 공유
        </Primary>
      </Footer>
    )
  }

  return (
    <TeacherChrome step={state.step} draftReady={state.sent} onStep={goStep} steps={STEPS} footer={footer}>
      <S2SourceProvider>
        {phase !== 'idle' ? (
          <p className="py-24 text-center text-xl font-semibold text-ink" role="status">
            {phase === 'sending' ? '학부모에게 보내는 중…' : '학부모가 답을 보냈습니다'}
          </p>
        ) : state.step === 1 ? (
          <SelectStep
            selected={state.selected}
            asks={state.asks}
            locked={state.sent}
            onToggle={(id) =>
              setState((current) => ({
                ...current,
                selected: current.selected.includes(id)
                  ? current.selected.filter((item) => item !== id)
                  : [...current.selected, id],
              }))
            }
            onAsk={(id, text) => setState((current) => ({ ...current, asks: { ...current.asks, [id]: text } }))}
          />
        ) : state.step === 2 ? (
          <PrepStep
            tab={state.prepTab}
            locked={state.confirmed}
            summaryText={state.summaryText}
            questions={state.questions}
            onTab={(prepTab) => patch({ prepTab })}
            onSummaryText={(id, text) =>
              setState((current) => ({ ...current, summaryText: { ...current.summaryText, [id]: text } }))
            }
            onQuestions={(questions) => patch({ questions })}
          />
        ) : (
          <RecordStep
            tab={state.recordTab}
            shared={state.shared}
            questions={confirmedQuestions}
            memo={state.memo}
            links={state.links}
            schoolActions={state.schoolActions}
            homeActions={state.homeActions}
            nextCheck={state.nextCheck}
            onMemo={(id, text) => setState((current) => ({ ...current, memo: { ...current.memo, [id]: text } }))}
            onLinks={(id, ids) => setState((current) => ({ ...current, links: { ...current.links, [id]: ids } }))}
            onSchool={(schoolActions) => patch({ schoolActions })}
            onHome={(homeActions) => patch({ homeActions })}
            onNextCheck={(nextCheck) => patch({ nextCheck })}
          />
        )}
      </S2SourceProvider>
    </TeacherChrome>
  )
}

function cleanRows(rows: string[]) {
  const kept = rows.map((row) => row.trim()).filter(Boolean)
  return kept.length > 0 ? kept : ['']
}

