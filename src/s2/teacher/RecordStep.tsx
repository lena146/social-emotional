// 교사 3단계: 상담 기록 — ① 상담 중 항목 아래에 메모 → ② 해 볼 일·다시 이야기할 시점을 정리해 공유
import { useState } from 'react'
import { CalendarDays, Check, ChevronDown, House, NotebookText, School, Trash } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { COUNSEL_MEMO_FOR_TEACHER } from '../../data/mockS2.ts'
import { SourceTags, shortDate } from '../SourceTags.tsx'
import { RECORDS } from '../../data/mock.ts'
import TaskEnd from '../../lib/TaskEnd.tsx'
import { SHARED_RECORD_IDS, type Question } from './state.ts'

export function linkedIds(question: Question, links: Record<string, string[]>) {
  return Array.from(new Set([...question.recordIds, ...(links[question.id] ?? [])]))
}

type Props = {
  tab: 'memo' | 'share'
  shared: boolean
  questions: Question[]
  memo: Record<string, string>
  links: Record<string, string[]>
  schoolActions: string[]
  homeActions: string[]
  nextCheck: string
  onMemo: (id: string, text: string) => void
  onLinks: (id: string, ids: string[]) => void
  onSchool: (rows: string[]) => void
  onHome: (rows: string[]) => void
  onNextCheck: (text: string) => void
}

export default function RecordStep(props: Props) {
  const { tab, shared } = props
  const stage = shared ? 3 : tab === 'memo' ? 1 : 2
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-ink md:text-2xl">상담 기록</h1>
      <ol className="flex flex-wrap items-center gap-2" aria-label="상담 기록 단계">
        {['자료 확인', '상담', '기록 공유'].map((label, index) => {
          const done = index < stage
          const current = index === stage
          return (
            <li key={label} className="flex items-center gap-2">
              {index > 0 ? <span className="text-sm text-muted">→</span> : null}
              <span
                aria-current={current ? 'step' : undefined}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${
                  current ? 'bg-step text-step-ink' : done ? 'bg-card text-ink' : 'bg-soft text-muted'
                }`}
              >
                {done ? <Check className="h-4 w-4 text-accent" aria-hidden /> : null}
                {label}
              </span>
            </li>
          )
        })}
      </ol>
      {shared ? <SharedView {...props} /> : tab === 'memo' ? <MemoView {...props} /> : <ShareView {...props} />}
    </div>
  )
}

function MemoView({ questions, memo, links, onMemo, onLinks }: Props) {
  const [memoOpen, setMemoOpen] = useState(true)
  return (
    <>
      <p className="text-base text-muted">상담을 마쳤다고 가정하고, 아래 메모를 참고해 기록을 남겨 주세요.</p>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
        <ol className="space-y-4">
          {questions.map((question, index) => (
            <li key={question.id} className="rounded-[18px] bg-card p-5">
              <p className="text-base font-semibold leading-7">
                <span className="mr-1 text-accent">{index + 1}</span>
                {question.text}
              </p>
              <SourceTags scope={`rec-${question.id}`} recordIds={linkedIds(question, links)} label="연결된 출처" />
              {question.recordIds.length === 0 ? (
                <LinkPicker value={links[question.id] ?? []} onChange={(ids) => onLinks(question.id, ids)} />
              ) : null}
              <label className="mt-3 block">
                <span className="text-sm text-muted">나눈 내용</span>
                <textarea
                  value={memo[question.id] ?? ''}
                  rows={3}
                  maxLength={600}
                  onChange={(event) => onMemo(question.id, event.target.value)}
                  className="mt-1 w-full resize-y rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-7"
                />
              </label>
            </li>
          ))}
        </ol>
        <aside className="rounded-[18px] bg-card p-5 max-lg:order-first lg:sticky lg:top-24">
          <button
            type="button"
            aria-expanded={memoOpen}
            onClick={() => setMemoOpen((value) => !value)}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-2 text-lg font-bold">
              <NotebookText className="h-5 w-5 text-accent" aria-hidden />
              상담 메모
            </span>
            <ChevronDown className={`h-5 w-5 text-muted transition-transform ${memoOpen ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          <div className={`reveal ${memoOpen ? 'open' : ''}`} inert={!memoOpen}>
            <div className="reveal-inner">
              <ul className="mt-3 space-y-2">
                {COUNSEL_MEMO_FOR_TEACHER.map((line) => (
                  <li key={line} className="rounded-[12px] bg-soft px-3 py-2 text-base leading-7">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}

function LinkPicker({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(value.length === 0)
  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="rounded-full px-2 py-0.5 text-[13px] font-semibold text-step-ink hover:bg-soft"
      >
        출처 연결하기
      </button>
      {open ? (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {SHARED_RECORD_IDS.map((id) => {
            const record = RECORDS.find((r) => r.id === id)
            if (!record) return null
            const on = value.includes(id)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? value.filter((v) => v !== id) : [...value, id])}
                className={`rounded-full border px-2.5 py-0.5 text-[13px] ${
                  on ? 'border-accent bg-step text-step-ink' : 'border-line bg-card text-muted'
                }`}
              >
                {shortDate(record.date)} {record.activity}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

function ActionCard({
  title,
  Icon,
  rows,
  onChange,
  placeholder,
}: {
  title: string
  placeholder: string
  Icon: LucideIcon
  rows: string[]
  onChange: (rows: string[]) => void
}) {
  return (
    <section className="rounded-[18px] bg-card p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Icon className="h-5 w-5 text-accent" aria-hidden />
        {title}
      </h2>
      <ul className="mt-3 space-y-2">
        {rows.map((row, index) => (
          <li key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={row}
              maxLength={200}
              placeholder={index === 0 ? placeholder : undefined}
              aria-label={`${title} ${index + 1}`}
              onChange={(event) => onChange(rows.map((r, i) => (i === index ? event.target.value : r)))}
              className="min-w-0 flex-1 rounded-[12px] border border-line bg-card px-3 py-2 text-base"
            />
            <button
              type="button"
              aria-label={`${title} ${index + 1} 지우기`}
              disabled={rows.length === 1 && !row}
              onClick={() => onChange(rows.length === 1 ? [''] : rows.filter((_, i) => i !== index))}
              className="rounded-full p-2 text-muted hover:bg-soft disabled:opacity-30"
            >
              <Trash className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={rows.length >= 5}
        onClick={() => onChange([...rows, ''])}
        className="mt-2 rounded-full px-3 py-1 text-sm font-semibold text-step-ink hover:bg-soft disabled:opacity-40"
      >
        + 줄 추가
      </button>
    </section>
  )
}

function ShareView({ questions, memo, links, schoolActions, homeActions, nextCheck, onSchool, onHome, onNextCheck }: Props) {
  const allLinked = Array.from(
    new Set(questions.filter((q) => memo[q.id]?.trim()).flatMap((q) => linkedIds(q, links))),
  ).sort()
  return (
    <>
      <p className="text-base text-muted">상담에서 함께 정한 일을 적어 주세요.</p>
      <div className="grid gap-5 md:grid-cols-2">
        <ActionCard title="학교에서 해 볼 일" placeholder="예: 쉬는 시간 시작할 때 함께 놀 친구 정해 주기" Icon={School} rows={schoolActions} onChange={onSchool} />
        <ActionCard title="가정에서 해 볼 일" placeholder="예: 잠들기 전 5분 이야기 끝까지 듣기" Icon={House} rows={homeActions} onChange={onHome} />
      </div>
      <section className="rounded-[18px] bg-card p-5">
        <h2 className="text-lg font-bold">다시 이야기할 시점</h2>
        <label className="mt-3 flex max-w-xl items-center gap-2 rounded-full border border-line bg-card px-4 py-2">
          <CalendarDays className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          <input
            type="text"
            value={nextCheck}
            maxLength={120}
            placeholder="예: 11월 리포트를 공유할 때"
            onChange={(event) => onNextCheck(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
          />
        </label>
      </section>
      <section className="rounded-[18px] bg-card p-5">
        <h2 className="text-lg font-bold">기록에 연결되는 출처</h2>
        <p className="mt-1 text-base text-muted">학부모는 상담 기록에서 이 기록들을 열어 볼 수 있습니다.</p>
        <SourceTags scope="share-all" recordIds={allLinked} />
      </section>
    </>
  )
}

function SharedView({ questions, memo, links, schoolActions, homeActions, nextCheck }: Props) {
  const school = schoolActions.filter((row) => row.trim())
  const home = homeActions.filter((row) => row.trim())
  return (
    <>
      <section className="rounded-[18px] bg-card p-6">
        <h2 className="text-xl font-bold">학부모에게 공유했습니다</h2>
        <p className="mt-1 text-base text-muted">상담 기록이 함께 본 출처 기록에 연결되어 남았습니다.</p>
        <div className="mt-5">
          <TaskEnd current="/new/s2/teacher" />
        </div>
      </section>
      <section className="rounded-[18px] bg-card p-6">
        <h2 className="text-lg font-bold">나눈 내용</h2>
        <ol className="mt-3 space-y-4">
          {questions
            .filter((q) => memo[q.id]?.trim())
            .map((question, index) => (
              <li key={question.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
                <p className="text-base font-semibold">
                  <span className="mr-1 text-accent">{index + 1}</span>
                  {question.text}
                </p>
                <p className="mt-1 text-base leading-7 whitespace-pre-line">{memo[question.id]}</p>
                <SourceTags scope={`done-${question.id}`} recordIds={linkedIds(question, links)} label="연결된 출처" />
              </li>
            ))}
        </ol>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        {(
          [
            ['학교에서 해 볼 일', School, school],
            ['가정에서 해 볼 일', House, home],
          ] as const
        ).map(([title, Icon, rows]) => (
          <section key={title} className="rounded-[18px] bg-card p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Icon className="h-5 w-5 text-accent" aria-hidden />
              {title}
            </h2>
            {rows.length === 0 ? (
              <p className="mt-2 text-base text-muted">적은 내용이 없습니다.</p>
            ) : (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-base leading-7">
                {rows.map((row, i) => (
                  <li key={i}>{row}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      {nextCheck.trim() ? (
        <p className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-base">
          <CalendarDays className="h-5 w-5 text-accent" aria-hidden />
          {nextCheck}
        </p>
      ) : null}
    </>
  )
}
