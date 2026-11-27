import { useState, type ReactNode } from 'react'
import { ChevronDown, House, Smile, Users, Wind } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  AREAS,
  CHANGE_CARDS,
  PERIOD,
  READING_GUIDE,
  REPORT_SHARED_DATE,
  SECTION_LABELS,
  STUDENT,
  countByArea,
} from '../data/mock.ts'
import type { AreaId, DraftSentence, HomeActivity, SelRecord } from '../data/mock.ts'
import { TEACHER_QUESTION, type WonderId } from '../data/mockExplain.ts'
import { formatMonthDay } from '../lib/date.ts'
import { countParent, countWonder } from '../lib/logParent.ts'
import type { SharedReport } from '../lib/storage.ts'
import { AREA_CLASS } from '../teacher/areas.ts'
import AskSheet from './AskSheet.tsx'
import ChatPanel from './chat/ChatPanel.tsx'
import type { ChatContext } from './chat/chatStore.ts'
import ScopeBox from './explain/ScopeBox.tsx'
import WonderSheet from './explain/WonderSheet.tsx'
import MonthStrip from './MonthStrip.tsx'
import RecordSheet from './RecordSheet.tsx'
import Speech from './Speech.tsx'

// 다른 화면에서 이 파일의 부품을 찾을 때를 위해 다시 내보냅니다.
export { default as Speech } from './Speech.tsx'
export { default as RecordSheet } from './RecordSheet.tsx'
export { default as MonthStrip } from './MonthStrip.tsx'

const AREA_ICON: Record<AreaId, LucideIcon> = {
  mind: Smile,
  self: Wind,
  relation: Users,
  community: House,
}

type Props = {
  report: SharedReport
  /** 리포트 맨 아래에 붙는 과업 이동 링크(참여자 화면에서만). */
  end?: ReactNode
}

/**
 * 학부모 리포트 (과업 #1).
 * 맨 위 요약 → 영역 카드(접힘, 안에 FF02 해석 범위) → 나머지는 접힌 구역 → 선생님께 질문 남기기.
 * 「AI에게 묻기」는 FF10 대화(폰 화면 전체)를 엽니다.
 */
export default function ParentReport({ report, end }: Props) {
  const [openAreas, setOpenAreas] = useState<AreaId[]>([])
  const [noteOpen, setNoteOpen] = useState(false)
  const [records, setRecords] = useState<SelRecord[] | null>(null)
  const [wonder, setWonder] = useState<{ area: AreaId; id: WonderId } | null>(null)
  const [chat, setChat] = useState<ChatContext | null>(null)
  const [ask, setAsk] = useState<{ initial: string } | null>(null)

  const shared = new Map(report.records.map((record) => [record.id, record]))
  const sharedIds = new Set(shared.keys())
  const counts = countByArea(report.records)
  const bySection = (section: string) => report.sentences.filter((sentence) => sentence.section === section)
  const summary = bySection('summary')
  const periodLabel = rangeLabel(PERIOD.start, REPORT_SHARED_DATE)

  const areas = AREAS.filter((area) => counts[area.id] > 0 || bySection(`area-${area.id}`).length > 0)
  const changes = CHANGE_CARDS.flatMap((card) => {
    const before = shared.get(card.before.recordId)
    const after = shared.get(card.after.recordId)
    const sentence = report.sentences.find((item) => item.id === card.sentenceId)
    return before && after && sentence ? [{ card, before, after }] : []
  })
  const strengths = bySection('strengths')
  const difficulties = bySection('difficulties')
  const wishes = bySection('wishes')

  function openRecords(ids: string[]) {
    const list = ids.map((id) => shared.get(id)).filter((record): record is SelRecord => Boolean(record))
    if (list.length === 0) return
    countParent('recordOpens')
    setRecords(list)
  }

  function showRecords(list: SelRecord[]) {
    if (list.length === 0) return
    countParent('recordOpens')
    setRecords(list)
  }

  function toggleArea(id: AreaId) {
    setOpenAreas((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      countParent('areaOpens')
      return [...current, id]
    })
  }

  function openChat(context: ChatContext) {
    countParent('chatOpens')
    setChat(context)
  }

  function sentenceChat(sentence: DraftSentence, area: AreaId | 'summary') {
    openChat({
      key: sentence.id,
      topic: area,
      label: area === 'summary' ? SECTION_LABELS.summary : SECTION_LABELS[`area-${area}`],
      text: sentence.text,
      recordIds: sentence.evidenceIds,
    })
  }

  function areaChat(area: AreaId) {
    openChat({
      key: `area-${area}`,
      topic: area,
      label: SECTION_LABELS[`area-${area}`],
      text: AREAS.find((item) => item.id === area)?.parentHint,
      recordIds: report.records.filter((record) => record.area === area).map((record) => record.id),
    })
  }

  function summaryChat() {
    openChat({
      key: 'summary',
      topic: 'summary',
      label: `${STUDENT.name}이의 ${PERIOD.label} 요약`,
      recordIds: [...new Set(summary.flatMap((sentence) => sentence.evidenceIds))],
    })
  }

  return (
    <div className="relative h-full overflow-y-auto bg-paper">
      <div className="space-y-3 px-5 py-5">
        <header className="rounded-[18px] bg-action px-5 py-5 text-on-action">
          <p className="text-sm">사회정서학습 리포트 · {periodLabel}</p>
          <h1 className="mt-1 text-2xl font-bold leading-snug">
            {STUDENT.name}이의 {PERIOD.label}
          </h1>
          <p className="mt-1 text-sm">
            {STUDENT.classLabel} · {STUDENT.teacher}
          </p>
        </header>

        {/* 1. 요약 */}
        <section className="rounded-[18px] bg-card px-5 py-5" aria-labelledby="summary-title">
          <h2 id="summary-title" className="text-lg font-bold text-ink">
            {SECTION_LABELS.summary}
          </h2>
          {summary.length > 0 ? (
            <div className="mt-3 space-y-3">
              {summary.map((sentence) => (
                <p key={sentence.id} className="text-base leading-7 text-ink">
                  {sentence.text}
                </p>
              ))}
            </div>
          ) : null}
          {report.teacherNote.trim() ? (
            <div className="mt-4">
              <button
                type="button"
                aria-expanded={noteOpen}
                onClick={() => setNoteOpen((open) => !open)}
                className="text-sm font-semibold text-accent"
              >
                {noteOpen ? '담임 선생님의 말 접기' : '담임 선생님의 말 보기'}
              </button>
              <div className={`reveal ${noteOpen ? 'open' : ''}`} inert={!noteOpen}>
                <div className="reveal-inner">
                  <p className="mt-2 rounded-[14px] bg-soft px-4 py-3 text-base leading-7 text-ink">{report.teacherNote}</p>
                </div>
              </div>
            </div>
          ) : null}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <p className="text-sm text-muted">학교에서 본 장면이며, 진단이나 평가가 아닙니다.</p>
            <button type="button" onClick={summaryChat} className="nowrap-label shrink-0 text-sm font-semibold text-accent">
              AI에게 묻기
            </button>
          </div>
        </section>

        {/* 2. 영역별 (접힘) */}
        <section aria-labelledby="areas-title" className="pt-3">
          <h2 id="areas-title" className="px-1 text-lg font-bold text-ink">
            영역별로 보기
          </h2>
          <p className="mt-1 px-1 text-sm text-muted">영역 옆 숫자는 기록 건수이며 점수가 아닙니다.</p>
          <div className="mt-3 space-y-3">
            {areas.map((area) => {
              const open = openAreas.includes(area.id)
              const Icon = AREA_ICON[area.id]
              const sentences = bySection(`area-${area.id}`)
              const word = firstChildWords(sentences, shared)
              return (
                <article key={area.id} className="rounded-[18px] bg-card">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`area-${area.id}`}
                    onClick={() => toggleArea(area.id)}
                    className="flex w-full items-center gap-3 px-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${AREA_CLASS[area.id].tag}`}>
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 text-base font-bold text-ink">{area.label}</span>
                    <span className="nowrap-label text-sm text-muted">기록 {counts[area.id]}건</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  <div id={`area-${area.id}`} className={`reveal ${open ? 'open' : ''}`} inert={!open}>
                    <div className="reveal-inner">
                      <div className="px-4 pb-4">
                        <p className="text-sm text-muted">{area.parentHint}</p>
                        <div className="mt-3 space-y-4">
                          {sentences.map((sentence) => (
                            <div key={sentence.id}>
                              <p className="text-base leading-7 text-ink">{sentence.text}</p>
                              <SentenceActions
                                count={sentence.evidenceIds.filter((id) => shared.has(id)).length}
                                onRecords={() => openRecords(sentence.evidenceIds)}
                                onAsk={() => sentenceChat(sentence, area.id)}
                              />
                            </div>
                          ))}
                        </div>
                        {word ? (
                          <div className="mt-4">
                            <Speech text={word} compact />
                          </div>
                        ) : null}
                        <ScopeBox
                          area={area.id}
                          sharedIds={sharedIds}
                          onWonder={(id) => {
                            countWonder(id)
                            setWonder({ area: area.id, id })
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* 3. 나머지 (모두 접힘) */}
        <section aria-labelledby="more-title" className="pt-3">
          <h2 id="more-title" className="px-1 text-lg font-bold text-ink">
            더 살펴보기
          </h2>
          <div className="mt-3 divide-y divide-line overflow-hidden rounded-[18px] bg-card">
            <Fold title={`${PERIOD.label} 한 달의 흐름`}>
              <MonthStrip records={report.records} onPick={showRecords} />
              <p className="mt-3 text-sm text-muted">점을 누르면 그날의 기록이 열립니다.</p>
            </Fold>

            {changes.length > 0 ? (
              <Fold title={SECTION_LABELS.changes}>
                <div className="space-y-3">
                  {changes.map(({ card, before, after }) => (
                    <article key={card.id} className="rounded-[14px] bg-soft px-4 py-3">
                      <p className="text-base font-bold text-ink">{card.title}</p>
                      <dl className="mt-2 space-y-1.5">
                        <div className="flex gap-3">
                          <dt className="nowrap-label w-16 shrink-0 text-sm leading-6 text-muted">{formatMonthDay(before.date)}</dt>
                          <dd className="text-base leading-6 text-ink">{card.before.label}</dd>
                        </div>
                        <div className="flex gap-3">
                          <dt className="nowrap-label w-16 shrink-0 text-sm leading-6 text-muted">{formatMonthDay(after.date)}</dt>
                          <dd className="text-base leading-6 text-ink">{card.after.label}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        onClick={() => openRecords([before.id, after.id])}
                        className="mt-2 text-sm font-semibold text-accent"
                      >
                        기록 보기 2
                      </button>
                    </article>
                  ))}
                </div>
              </Fold>
            ) : null}

            {strengths.length + difficulties.length > 0 ? (
              <Fold title="강점과 시간이 필요한 부분">
                <SentenceList title={SECTION_LABELS.strengths} sentences={strengths} shared={shared} onRecords={openRecords} />
                <SentenceList title={SECTION_LABELS.difficulties} sentences={difficulties} shared={shared} onRecords={openRecords} />
              </Fold>
            ) : null}

            {wishes.length > 0 ? (
              <Fold title={SECTION_LABELS.wishes}>
                <SentenceList sentences={wishes} shared={shared} onRecords={openRecords} />
              </Fold>
            ) : null}

            {report.homeActivities.length > 0 ? (
              <Fold title="집에서 해 볼 활동">
                <div className="space-y-3">
                  {report.homeActivities.map((item) => (
                    <HomeItem key={item.id} item={item} />
                  ))}
                </div>
              </Fold>
            ) : null}

            <Fold title="이 리포트를 읽는 법">
              <div className="space-y-3">
                {READING_GUIDE.slice(0, 3).map((item) => (
                  <div key={item.title}>
                    <p className="text-base font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-sm leading-6 text-muted">{item.body}</p>
                  </div>
                ))}
              </div>
            </Fold>
          </div>
        </section>

        <div className="pt-3 pb-4">
          <button
            type="button"
            onClick={() => setAsk({ initial: '' })}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            선생님께 질문 남기기
          </button>
          <p className="mt-3 text-center text-sm text-muted">
            {STUDENT.classLabel} {STUDENT.teacher} · {formatMonthDay(REPORT_SHARED_DATE)} 공유
          </p>
          {end ? <div className="mt-6 border-t border-line pt-4">{end}</div> : null}
        </div>
      </div>

      {wonder ? (
        <WonderSheet
          key={`${wonder.area}-${wonder.id}`}
          area={wonder.area}
          wonder={wonder.id}
          shared={shared}
          onOpenRecords={showRecords}
          onClose={() => setWonder(null)}
          onAskAI={() => {
            countParent('explainToChat')
            const area = wonder.area
            setWonder(null)
            areaChat(area)
          }}
          onAskTeacher={() => {
            const initial = TEACHER_QUESTION[wonder.area][wonder.id]
            setWonder(null)
            setAsk({ initial })
          }}
        />
      ) : null}

      {chat ? (
        <ChatPanel key={chat.key} context={chat} shared={shared} onOpenRecords={showRecords} onClose={() => setChat(null)} />
      ) : null}

      {ask ? <AskSheet initial={ask.initial} onClose={() => setAsk(null)} /> : null}

      {records ? <RecordSheet records={records} onClose={() => setRecords(null)} /> : null}
    </div>
  )
}

function SentenceActions({ count, onRecords, onAsk }: { count: number; onRecords: () => void; onAsk: () => void }) {
  return (
    <div className="mt-1 flex gap-4">
      {count > 0 ? (
        <button type="button" onClick={onRecords} className="py-1 text-sm font-semibold text-accent">
          기록 보기 {count}
        </button>
      ) : null}
      <button type="button" onClick={onAsk} className="py-1 text-sm font-semibold text-accent">
        AI에게 묻기
      </button>
    </div>
  )
}

function SentenceList({
  title,
  sentences,
  shared,
  onRecords,
}: {
  title?: string
  sentences: DraftSentence[]
  shared: Map<string, SelRecord>
  onRecords: (ids: string[]) => void
}) {
  if (sentences.length === 0) return null
  return (
    <div className="mt-1 [&+&]:mt-5">
      {title ? <p className="text-sm font-semibold text-muted">{title}</p> : null}
      <ul className="mt-1 space-y-3">
        {sentences.map((sentence) => {
          const count = sentence.evidenceIds.filter((id) => shared.has(id)).length
          return (
            <li key={sentence.id}>
              <p className="text-base leading-7 text-ink">{sentence.text}</p>
              {count > 0 ? (
                <button
                  type="button"
                  onClick={() => onRecords(sentence.evidenceIds)}
                  className="py-1 text-sm font-semibold text-accent"
                >
                  기록 보기 {count}
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Fold({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 px-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <span className="min-w-0 flex-1 text-base font-semibold text-ink">{title}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div className={`reveal ${open ? 'open' : ''}`} inert={!open}>
        <div className="reveal-inner">
          <div className="px-4 pb-5">{children}</div>
        </div>
      </div>
    </div>
  )
}

function HomeItem({ item }: { item: HomeActivity }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="rounded-[14px] bg-soft px-4 py-3">
      <h3 className="text-base font-bold text-ink">{item.title}</h3>
      <p className="mt-1 text-base leading-7 text-ink">{item.how}</p>
      {item.why ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="mt-1 py-1 text-sm font-semibold text-accent"
          >
            {open ? '접기' : '학교에서 본 모습과의 연결'}
          </button>
          <div className={`reveal ${open ? 'open' : ''}`} inert={!open}>
            <div className="reveal-inner">
              <p className="text-sm leading-6 text-muted">{item.why}</p>
            </div>
          </div>
        </>
      ) : null}
    </article>
  )
}

/** 영역 문장들의 기록 가운데 처음 나오는 아이의 말 하나. */
function firstChildWords(sentences: DraftSentence[], shared: Map<string, SelRecord>) {
  for (const sentence of sentences) {
    for (const id of sentence.evidenceIds) {
      const words = shared.get(id)?.childWords
      if (words) return words
    }
  }
  return undefined
}

function rangeLabel(start: string, end: string) {
  const [, startMonth, startDay] = start.split('-')
  const [, endMonth, endDay] = end.split('-')
  if (startMonth === endMonth) return `${Number(startMonth)}월 ${Number(startDay)}일 ~ ${Number(endDay)}일`
  return `${formatMonthDay(start)} ~ ${formatMonthDay(end)}`
}
