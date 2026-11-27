// 교사 2단계: 상담 준비 — 왼쪽은 학교·가정 모습(출처), 오른쪽은 AI 요약 / 질문 초안을 차례로 견주어 고친다.
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ListChecks, Sparkles } from 'lucide-react'
import { AI_SUMMARY, HOME_VIEW_LABELS, QUESTION_DRAFTS, SUMMARY_GROUP_LABELS } from '../../data/mockS2.ts'
import type { SummaryGroup } from '../../data/mockS2.ts'
import { logS2 } from '../../lib/logS2.ts'
import { HOME_VIEW_ICON } from '../homeView.tsx'
import Speech from '../Speech.tsx'
import { SourceTags } from '../SourceTags.tsx'
import { ANSWERED_ITEMS, itemNoForInput, type Question } from './state.ts'

const GROUPS = Object.keys(SUMMARY_GROUP_LABELS) as SummaryGroup[]

type Focus = { key: string; recordIds: string[]; parentInputIds: string[] } | null

type Props = {
  tab: 'summary' | 'questions'
  locked: boolean
  summaryText: Record<string, string>
  questions: Question[]
  onTab: (tab: 'summary' | 'questions') => void
  onSummaryText: (id: string, text: string) => void
  onQuestions: (next: Question[]) => void
}

export default function PrepStep({ tab, locked, summaryText, questions, onTab, onSummaryText, onQuestions }: Props) {
  const [focus, setFocus] = useState<Focus>(null)
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})

  const hitItemIds = focus
    ? ANSWERED_ITEMS.filter(
        (entry) =>
          entry.records.some((r) => focus.recordIds.includes(r.id)) ||
          (entry.input ? focus.parentInputIds.includes(entry.input.id) : false),
      ).map((entry) => entry.item.id)
    : []

  useEffect(() => {
    const first = hitItemIds[0]
    const card = first ? cardRefs.current[first] : null
    card?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focus?.key])

  function check(next: NonNullable<Focus>) {
    if (focus?.key === next.key) {
      setFocus(null)
      return
    }
    logS2.summaryCheck()
    setFocus(next)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink md:text-2xl">상담 준비</h1>
        <p className="mt-1 text-base text-muted">학부모가 아래 {ANSWERED_ITEMS.length}개 항목에 답했습니다.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_440px] xl:grid-cols-[1fr_520px]">
        <section aria-label="학교와 가정에서 본 모습" className="space-y-3">
          <h2 className="text-lg font-bold">학교와 가정에서 본 모습</h2>
          {ANSWERED_ITEMS.map((entry) => (
            <ItemCard
              key={entry.item.id}
              entry={entry}
              hit={hitItemIds.includes(entry.item.id)}
              focus={focus}
              cardRef={(el) => {
                cardRefs.current[entry.item.id] = el
              }}
            />
          ))}
        </section>

        <section aria-label="AI 제안" className="rounded-[18px] bg-card p-4 max-lg:order-first md:p-5 lg:sticky lg:top-24">
          <div role="tablist" className="flex gap-1 rounded-full bg-soft p-1">
            {(
              [
                ['summary', '1. AI 요약 확인'],
                ['questions', '2. 질문 초안 고치기'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={tab === id}
                onClick={() => onTab(id)}
                className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold md:px-4 md:text-base ${
                  tab === id ? 'bg-card text-ink' : 'text-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 pr-1 lg:max-h-[calc(100vh-21rem)] lg:overflow-y-auto">
            {tab === 'summary' ? (
              <SummaryPanel summaryText={summaryText} focus={focus} onCheck={check} onEdit={onSummaryText} />
            ) : (
              <QuestionPanel questions={questions} locked={locked} focus={focus} onCheck={check} onChange={onQuestions} />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function ItemCard({
  entry,
  hit,
  focus,
  cardRef,
}: {
  entry: (typeof ANSWERED_ITEMS)[number]
  hit: boolean
  focus: Focus
  cardRef: (el: HTMLElement | null) => void
}) {
  const [open, setOpen] = useState(false)
  const shown = open || hit
  const input = entry.input
  const ViewIcon = input?.homeView ? HOME_VIEW_ICON[input.homeView] : null
  return (
    <article
      ref={cardRef}
      className={`rounded-[18px] bg-card p-5 ${hit ? 'outline outline-2 outline-accent' : ''}`}
    >
      <p className="text-sm text-muted">항목 {entry.no} · 학교 기록</p>
      <p className="mt-1 text-base leading-7">{entry.sentence?.text}</p>
      <SourceTags scope={`item-${entry.item.id}`} recordIds={entry.records.map((r) => r.id)} highlightIds={focus?.recordIds} />

      {input ? (
        <div className="mt-4 border-t border-line pt-4">
          {ViewIcon && input.homeView ? (
            <p className="flex items-center gap-2 text-base font-semibold">
              <ViewIcon className="h-5 w-5 text-accent" aria-hidden />
              {HOME_VIEW_LABELS[input.homeView]}
            </p>
          ) : null}
          {input.question ? (
            <div className="mt-2">
              <Speech label="궁금한 점" text={input.question} quote={false} />
            </div>
          ) : null}
          {input.homeNote ? (
            <>
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen((value) => !value)}
                className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold text-muted hover:bg-soft"
              >
                가정에서 본 모습
                <ChevronDown className={`h-4 w-4 transition-transform ${shown ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              <div className={`reveal ${shown ? 'open' : ''}`} inert={!shown}>
                <div className="reveal-inner">
                  <div className="pt-2">
                    <Speech text={input.homeNote} quote={false} />
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}

function ParentTags({ ids, onClick }: { ids: string[]; onClick: () => void }) {
  if (ids.length === 0) return null
  return (
    <>
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          onClick={onClick}
          className="rounded-full border border-line bg-card px-2 py-0.5 text-[13px] text-muted hover:bg-soft"
        >
          학부모 입력 · 항목 {itemNoForInput(id) ?? '-'}
        </button>
      ))}
    </>
  )
}

function SummaryPanel({
  summaryText,
  focus,
  onCheck,
  onEdit,
}: {
  summaryText: Record<string, string>
  focus: Focus
  onCheck: (next: NonNullable<Focus>) => void
  onEdit: (id: string, text: string) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-base text-muted">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden />
        AI가 정리한 요약입니다. 확인해 주세요.
      </p>
      {GROUPS.map((group) => (
        <div key={group} className="rounded-[18px] bg-soft p-4">
          <h3 className="text-base font-bold">{SUMMARY_GROUP_LABELS[group]}</h3>
          <ul className="mt-2 space-y-3">
            {AI_SUMMARY.filter((point) => point.group === group).map((point) => {
              const key = `m-${point.id}`
              const active = focus?.key === key
              const text = summaryText[point.id] ?? point.text
              const next = { key, recordIds: point.recordIds, parentInputIds: point.parentInputIds }
              return (
                <li key={point.id} className={`rounded-[14px] bg-card p-3 ${active ? 'outline outline-2 outline-accent' : ''}`}>
                  {editing === point.id ? (
                    <EditBox
                      value={draft}
                      onChange={setDraft}
                      onCancel={() => setEditing(null)}
                      onSave={() => {
                        const clean = draft.trim()
                        if (clean && clean !== text) {
                          onEdit(point.id, clean)
                          logS2.summaryEdit(point.id)
                        }
                        setEditing(null)
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => onCheck(next)}
                      className="w-full text-left text-base leading-7 hover:text-step-ink"
                    >
                      {text}
                    </button>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SourceTags scope={key} recordIds={point.recordIds} />
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <ParentTags ids={point.parentInputIds} onClick={() => onCheck(next)} />
                      {editing === point.id ? null : (
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(text)
                            setEditing(point.id)
                          }}
                          className="rounded-full px-2 py-0.5 text-[13px] font-semibold text-step-ink hover:bg-soft"
                        >
                          고치기
                        </button>
                      )}
                      {summaryText[point.id] ? <span className="text-[13px] text-muted">고침</span> : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

function QuestionPanel({
  questions,
  locked,
  focus,
  onCheck,
  onChange,
}: {
  questions: Question[]
  locked: boolean
  focus: Focus
  onCheck: (next: NonNullable<Focus>) => void
  onChange: (next: Question[]) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= questions.length) return
    const next = [...questions]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  function save(question: Question) {
    const clean = draft.trim()
    if (!clean) {
      if (question.custom && !question.text) onChange(questions.filter((q) => q.id !== question.id))
      setEditing(null)
      return
    }
    if (clean !== question.text) {
      if (question.custom) {
        if (!question.text) logS2.questionAdd()
      } else {
        logS2.questionEdit(question.id)
      }
      onChange(questions.map((q) => (q.id === question.id ? { ...q, text: clean } : q)))
    }
    setEditing(null)
  }

  function cancel(question: Question) {
    if (question.custom && !question.text) onChange(questions.filter((q) => q.id !== question.id))
    setEditing(null)
  }

  function add() {
    const id = `c${Date.now()}`
    onChange([...questions, { id, text: '', recordIds: [], parentInputIds: [], selected: true, custom: true }])
    setDraft('')
    setEditing(id)
  }

  const selectedCount = questions.filter((q) => q.selected && q.text).length

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-base text-muted">
        <ListChecks className="h-4 w-4 text-accent" aria-hidden />
        상담에서 물을 질문을 고르고, 출처와 견주어 고쳐 주세요. ({selectedCount}개 고름)
      </p>
      <ol className="space-y-3">
        {questions.map((question, index) => {
          const key = `q-${question.id}`
          const active = focus?.key === key
          const next = { key, recordIds: question.recordIds, parentInputIds: question.parentInputIds }
          return (
            <li
              key={question.id}
              className={`rounded-[14px] border-l-4 bg-soft p-3 ${question.selected ? 'border-accent' : 'border-transparent'} ${
                active ? 'outline outline-2 outline-accent' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  aria-label={`질문 ${index + 1} 고르기`}
                  checked={question.selected}
                  disabled={locked}
                  onChange={() =>
                    onChange(questions.map((q) => (q.id === question.id ? { ...q, selected: !q.selected } : q)))
                  }
                  className="mt-1.5 h-5 w-5 shrink-0 accent-action"
                />
                <div className="min-w-0 flex-1">
                  {editing === question.id ? (
                    <EditBox
                      value={draft}
                      onChange={setDraft}
                      onCancel={() => cancel(question)}
                      onSave={() => save(question)}
                      placeholder="상담에서 물을 질문을 적어 주세요"
                    />
                  ) : (
                    <p className="text-base leading-7">
                      <span className="mr-1 font-bold text-accent">{index + 1}</span>
                      {question.text}
                    </p>
                  )}
                  {question.why ? <p className="mt-1 text-sm text-muted">{question.why}</p> : null}
                  <SourceTags scope={key} recordIds={question.recordIds} />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <ParentTags ids={question.parentInputIds} onClick={() => onCheck(next)} />
                    {question.recordIds.length > 0 ? (
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => onCheck(next)}
                        className="rounded-full px-2 py-0.5 text-[13px] font-semibold text-step-ink hover:bg-card"
                      >
                        출처 견주기
                      </button>
                    ) : null}
                    {locked || editing === question.id ? null : (
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(question.text)
                          setEditing(question.id)
                        }}
                        className="rounded-full px-2 py-0.5 text-[13px] font-semibold text-step-ink hover:bg-card"
                      >
                        고치기
                      </button>
                    )}
                    {isEdited(question) ? <span className="text-[13px] text-muted">고침</span> : null}
                    {question.custom ? <span className="text-[13px] text-muted">직접 추가</span> : null}
                  </div>
                </div>
                {locked ? null : (
                  <div className="flex shrink-0 flex-col">
                    <button
                      type="button"
                      aria-label={`질문 ${index + 1} 위로`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="rounded-full p-1 text-muted hover:bg-card disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`질문 ${index + 1} 아래로`}
                      disabled={index === questions.length - 1}
                      onClick={() => move(index, 1)}
                      className="rounded-full p-1 text-muted hover:bg-card disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {locked ? null : (
        <button
          type="button"
          onClick={add}
          disabled={editing !== null}
          className="w-full rounded-full border border-dashed border-line px-4 py-2.5 text-base font-semibold text-muted hover:bg-soft disabled:opacity-50"
        >
          + 질문 직접 추가
        </button>
      )}
    </div>
  )
}

function EditBox({
  value,
  onChange,
  onSave,
  onCancel,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  placeholder?: string
}) {
  return (
    <div>
      <textarea
        autoFocus
        value={value}
        rows={3}
        maxLength={300}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel()
        }}
        className="w-full resize-none rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-7"
      />
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-full px-3 py-1 text-sm font-semibold text-muted hover:bg-soft">
          취소
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!value.trim()}
          className="rounded-full bg-action px-4 py-1 text-sm font-bold text-on-action disabled:opacity-50"
        >
          저장
        </button>
      </div>
    </div>
  )
}

function isEdited(question: Question) {
  const original = QUESTION_DRAFTS.find((draft) => draft.id === question.id)
  return Boolean(original && original.text !== question.text)
}
