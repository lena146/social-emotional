// 학부모 3단계: 상담 기록 확인 — 기록을 읽고, 연결된 관찰 기록과 상담 메모의 근거를 열어 본다.
import { useState } from 'react'
import { CalendarDays, ChevronDown, House, School } from 'lucide-react'
import { RECORDS } from '../../data/mock.ts'
import type { SelRecord } from '../../data/mock.ts'
import {
  COUNSEL_ACTION_LINKS,
  COUNSEL_RECORD,
  COUNSEL_TOPIC_LINKS,
  HOME_VIEW_LABELS,
  RECORD_CONFIRM_OPTIONS,
} from '../../data/mockS2.ts'
import { logS2 } from '../../lib/logS2.ts'
import RecordSheet from '../RecordSheet.tsx'
import Speech from '../Speech.tsx'
import StageDots from './StageDots.tsx'
import type { Answer, ParentState } from './state.ts'

function recordsOf(ids: string[]) {
  return ids.map((id) => RECORDS.find((r) => r.id === id)).filter((r): r is SelRecord => Boolean(r))
}

type Props = {
  answers: Record<string, Answer>
  confirm: ParentState['confirm']
  differText: string
  onConfirm: (value: ParentState['confirm']) => void
  onDiffer: (text: string) => void
  onSend: () => void
}

export default function RecordScreen({ answers, confirm, differText, onConfirm, onDiffer, onSend }: Props) {
  const [open, setOpen] = useState<string[]>([COUNSEL_RECORD.topics[0]?.id ?? ''])
  const [sheet, setSheet] = useState<SelRecord[] | null>(null)

  function openRecords(ids: string[]) {
    logS2.parentCounselRecordOpen()
    setSheet(recordsOf(ids))
  }

  const canSend = confirm === 'ok' || (confirm === 'differ' && differText.trim().length > 0)

  return (
    <div className="h-full overflow-y-auto">
      <div className="space-y-5 px-5 py-6">
        <StageDots current={2} />
        <div>
          <h1 className="text-xl leading-snug font-bold">상담이 끝났습니다. 선생님이 남긴 기록을 확인해 주세요.</h1>
          <p className="mt-1 text-sm text-muted">
            {COUNSEL_RECORD.dateLabel} · {COUNSEL_RECORD.mode}
          </p>
        </div>

        <section className="rounded-[18px] bg-point p-4" aria-label="가정에서 해 볼 일">
          <h2 className="flex items-center gap-2 text-lg font-bold text-point-ink">
            <House className="h-5 w-5" aria-hidden />
            가정에서 해 볼 일
          </h2>
          <ActionList
            rows={COUNSEL_RECORD.homeActions}
            links={COUNSEL_ACTION_LINKS.homeActions}
            onOpen={openRecords}
          />
        </section>

        <section aria-label="학교에서 해 볼 일" className="px-1">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <School className="h-5 w-5 text-accent" aria-hidden />
            학교에서 해 볼 일
          </h2>
          <ActionList
            rows={COUNSEL_RECORD.schoolActions}
            links={COUNSEL_ACTION_LINKS.schoolActions}
            onOpen={openRecords}
          />
        </section>

        <section aria-label="상담에서 나눈 이야기" className="space-y-2">
          <h2 className="px-1 text-lg font-bold">상담에서 나눈 이야기</h2>
          {COUNSEL_RECORD.topics.map((topic) => {
            const isOpen = open.includes(topic.id)
            const link = COUNSEL_TOPIC_LINKS[topic.id]
            const mine = link ? answers[link.itemId] : undefined
            return (
              <article key={topic.id} className="rounded-[18px] bg-card">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpen((current) =>
                      current.includes(topic.id) ? current.filter((id) => id !== topic.id) : [...current, topic.id],
                    )
                  }
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span className="text-base font-semibold">{topic.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                <div className={`reveal ${isOpen ? 'open' : ''}`} inert={!isOpen}>
                  <div className="reveal-inner">
                    <div className="space-y-3 px-4 pb-4">
                      <p className="text-base leading-7">{topic.discussed}</p>
                      {mine && (mine.homeView || mine.note.trim() || mine.question.trim()) ? (
                        <div className="space-y-1">
                          <p className="text-right text-sm text-muted">내가 전한 내용</p>
                          <Speech
                            align="right"
                            quote={false}
                            text={[mine.homeView ? HOME_VIEW_LABELS[mine.homeView] : '', mine.note.trim(), mine.question.trim()]
                              .filter(Boolean)
                              .join(' · ')}
                          />
                        </div>
                      ) : null}
                      {link ? (
                        <button
                          type="button"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => openRecords(link.recordIds)}
                          className="rounded-full border border-line px-4 py-1.5 text-base font-semibold text-step-ink"
                        >
                          기록 보기 {link.recordIds.length}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <p className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-base">
          <CalendarDays className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          {COUNSEL_RECORD.nextCheck}
        </p>

        <section className="space-y-3 rounded-[18px] bg-card p-4" aria-label="기록 확인">
          <h2 className="text-base font-bold">기록을 확인하셨나요?</h2>
          <div className="grid gap-2">
            {RECORD_CONFIRM_OPTIONS.map((option) => {
              const on = confirm === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onConfirm(option.id as ParentState['confirm'])}
                  className={`rounded-full border px-4 py-2 text-left text-base ${
                    on ? 'border-accent bg-step font-semibold text-step-ink' : 'border-line bg-card'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
          {confirm === 'differ' ? (
            <textarea
              autoFocus
              value={differText}
              rows={3}
              maxLength={400}
              placeholder="어떤 부분을 다르게 이해하셨는지 적어 주세요"
              onChange={(event) => onDiffer(event.target.value)}
              className="w-full resize-none rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-7"
            />
          ) : null}
          <button
            type="button"
            disabled={!canSend}
            onClick={onSend}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action disabled:opacity-50"
          >
            선생님께 보내기
          </button>
        </section>
      </div>
      <RecordSheet records={sheet} onClose={() => setSheet(null)} />
    </div>
  )
}

function ActionList({
  rows,
  links,
  onOpen,
}: {
  rows: string[]
  links: string[][]
  onOpen: (ids: string[]) => void
}) {
  return (
    <ul className="mt-2 space-y-2">
      {rows.map((row, index) => (
        <li key={row} className="rounded-[14px] bg-card p-3">
          <p className="text-base leading-7">{row}</p>
          {links[index]?.length ? (
            <button
              type="button"
              onClick={() => onOpen(links[index])}
              className="mt-1 -ml-2 rounded-full px-2 py-0.5 text-sm font-semibold text-step-ink"
            >
              기록 보기 {links[index].length}
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
