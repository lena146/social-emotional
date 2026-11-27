// 학부모 2단계: 자료 보기와 덧붙이기 — 한 화면에 한 항목
import { useEffect, useRef, useState } from 'react'
import { AREAS } from '../../data/mock.ts'
import type { SelRecord } from '../../data/mock.ts'
import { HOME_VIEW_LABELS, PARENT_QUESTION_CHIPS } from '../../data/mockS2.ts'
import { logS2 } from '../../lib/logS2.ts'
import { AREA_CLASS } from '../../teacher/areas.ts'
import { HOME_VIEW_ICON, HOME_VIEWS } from '../homeView.tsx'
import RecordSheet from '../RecordSheet.tsx'
import Speech from '../Speech.tsx'
import { EMPTY_ANSWER, ITEMS, isAnswered, type Answer } from './state.ts'

type Props = {
  index: number
  answers: Record<string, Answer>
  onIndex: (index: number) => void
  onAnswer: (itemId: string, answer: Answer) => void
  onBack: () => void
  onSend: () => void
}

export default function ItemsScreen({ index, answers, onIndex, onAnswer, onBack, onSend }: Props) {
  const entry = ITEMS[index]
  const answer = answers[entry.item.id] ?? EMPTY_ANSWER
  const [expanded, setExpanded] = useState(false)
  const [sheet, setSheet] = useState<SelRecord[] | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const answeredCount = ITEMS.filter((it) => isAnswered(answers[it.item.id])).length
  const last = index === ITEMS.length - 1
  const area = AREAS.find((a) => a.id === entry.area)

  useEffect(() => {
    setExpanded(false)
    scrollRef.current?.scrollTo(0, 0)
  }, [index])

  function set(patch: Partial<Answer>) {
    onAnswer(entry.item.id, { ...answer, ...patch })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line bg-card px-5 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onBack} className="rounded-full px-2 py-1 text-base font-semibold text-muted">
            ‹ 처음
          </button>
          <div className="flex items-center gap-2" aria-label={`${ITEMS.length}개 항목 중 ${answeredCount}개 답함`}>
            {ITEMS.map((it, i) => {
              const done = isAnswered(answers[it.item.id])
              return (
                <button
                  key={it.item.id}
                  type="button"
                  aria-label={`항목 ${i + 1}${done ? ' (답함)' : ''}`}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => onIndex(i)}
                  className={`h-3.5 w-3.5 rounded-full border-2 border-accent ${done ? 'bg-accent' : 'bg-card'} ${
                    i === index ? 'ring-2 ring-ink ring-offset-2' : ''
                  }`}
                />
              )
            })}
          </div>
          <span className="w-12 text-right text-sm text-muted">
            {index + 1}/{ITEMS.length}
          </span>
        </div>
        <p className="mt-2 text-center text-sm text-muted">모든 항목에 답하지 않아도 됩니다</p>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <article className="rounded-[18px] bg-card p-5">
          {area ? (
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold ${AREA_CLASS[entry.area].tag}`}>
              {area.label}
            </span>
          ) : null}
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className={`mt-3 w-full text-left text-lg leading-8 font-semibold ${expanded ? '' : 'line-clamp-2'}`}
          >
            {entry.sentence?.text}
          </button>
          {entry.words ? (
            <div className="mt-3">
              <Speech text={entry.words} />
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => {
              logS2.parentRecordOpen()
              setSheet(entry.records)
            }}
            className="mt-3 rounded-full border border-line px-4 py-1.5 text-base font-semibold text-step-ink"
          >
            기록 보기
          </button>
          {entry.item.teacherAsk ? (
            <div className="mt-4 rounded-[14px] bg-soft px-4 py-3">
              <p className="text-sm text-muted">선생님의 질문</p>
              <p className="mt-1 text-base leading-7">{entry.item.teacherAsk}</p>
            </div>
          ) : null}
        </article>

        <section className="space-y-4 rounded-[18px] bg-card p-5" aria-label="가정에서 본 모습 덧붙이기">
          <fieldset>
            <legend className="text-base font-bold">집에서는 어떤가요?</legend>
            <div className="mt-2 grid gap-2">
              {HOME_VIEWS.map((view) => {
                const Icon = HOME_VIEW_ICON[view]
                const on = answer.homeView === view
                return (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ homeView: on ? '' : view })}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-left text-base ${
                      on ? 'border-accent bg-step font-semibold text-step-ink' : 'border-line bg-card'
                    }`}
                  >
                    <Icon className="h-5 w-5 text-accent" aria-hidden />
                    {HOME_VIEW_LABELS[view]}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <label className="block">
            <span className="text-base font-bold">가정에서 본 모습</span>
            <textarea
              value={answer.note}
              rows={3}
              maxLength={400}
              placeholder="집에서 본 모습을 적어 주세요 (선택)"
              onChange={(event) => set({ note: event.target.value })}
              className="mt-2 w-full resize-none rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-7"
            />
          </label>
          <label className="block">
            <span className="text-base font-bold">궁금한 점</span>
            <textarea
              value={answer.question}
              rows={2}
              maxLength={300}
              placeholder="선생님께 묻고 싶은 점 (선택)"
              onChange={(event) => set({ question: event.target.value })}
              className="mt-2 w-full resize-none rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-7"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {PARENT_QUESTION_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => set({ question: chip })}
                className="rounded-full bg-soft px-3 py-1 text-sm text-ink"
              >
                {chip}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="flex gap-2 border-t border-line bg-card px-5 py-3">
        {index > 0 ? (
          <button
            type="button"
            onClick={() => onIndex(index - 1)}
            className="rounded-full px-4 py-3 text-base font-semibold text-muted"
          >
            이전
          </button>
        ) : null}
        {last ? (
          <button
            type="button"
            disabled={answeredCount === 0}
            onClick={onSend}
            className="flex-1 rounded-full bg-action px-5 py-3 text-base font-bold text-on-action disabled:opacity-50"
          >
            {answeredCount === 0 ? '한 항목 이상 답해 주세요' : `선생님께 보내기 (${answeredCount}개 답함)`}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onIndex(index + 1)}
            className="flex-1 rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            다음 항목
          </button>
        )}
      </div>

      <RecordSheet records={sheet} onClose={() => setSheet(null)} />
    </div>
  )
}
