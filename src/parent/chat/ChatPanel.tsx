import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SendHorizontal } from 'lucide-react'
import type { SelRecord } from '../../data/mock.ts'
import {
  BASIS_GENERAL,
  BASIS_INTRO,
  CHIPS,
  CLARIFY,
  DRAFT_INTRO,
  QUESTION_DRAFTS,
  REFUSALS,
  REFUSAL_OFFER,
  SEGMENT_LABEL,
  SENT_NOTE,
  TOPIC_ANSWERS,
  type ChipId,
  type Segment,
} from '../../data/mockChat.ts'
import { formatMonthDay } from '../../lib/date.ts'
import { countParent } from '../../lib/logParent.ts'
import { PendingLabel, TypingBubble, usePending, WAIT } from '../../ui/Loading.tsx'
import Sheet from '../Sheet.tsx'
import { loadThread, matchChip, newId, saveThread, type AnswerKey, type ChatContext, type ChatMsg } from './chatStore.ts'

const CHIP_LABEL = Object.fromEntries(CHIPS.map((chip) => [chip.id, chip.label])) as Record<ChipId, string>
const WELCOME: Segment[] = [
  { kind: 'note', text: '궁금한 점을 골라 묻거나 직접 적어 주세요. 기록에 있는 내용과 일반적인 설명을 나눠서 답합니다.' },
]

type Props = {
  context: ChatContext
  shared: Map<string, SelRecord>
  onOpenRecords: (records: SelRecord[]) => void
  onClose: () => void
}

/** FF10 자녀 자료를 보며 질문하는 AI 대화. 폰 화면 전체를 덮습니다. */
export default function ChatPanel({ context, shared, onOpenRecords, onClose }: Props) {
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => loadThread(context.key))
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const lastAnswer = useRef(0)
  // AI 답·질문 정리는 「입력 중」 말풍선 뒤에, 선생님께 남기기는 버튼 안 점 뒤에 붙습니다.
  const reply = usePending<'answer' | 'draft'>()
  const sending = usePending<string>()

  useEffect(() => {
    saveThread(context.key, msgs)
  }, [context.key, msgs])

  useEffect(() => {
    const root = scrollRef.current
    if (root) root.scrollTop = root.scrollHeight
  }, [msgs.length, reply.pending])

  const openDraft = msgs.some((msg) => msg.role === 'draft' && !msg.sent)

  function segmentsFor(answer: AnswerKey): Segment[] {
    if (answer === 'basis') {
      const ids = context.recordIds.filter((id) => shared.has(id))
      if (ids.length === 0) return [{ kind: 'general', text: '이 내용과 연결된 공유 기록이 없습니다.' }]
      return [
        { kind: 'record', text: BASIS_INTRO, recordIds: ids },
        { kind: 'general', text: BASIS_GENERAL },
      ]
    }
    if (answer === 'compare' || answer === 'judge') return [...REFUSALS[answer], { kind: 'note', text: REFUSAL_OFFER }]
    if (answer === 'clarify') return CLARIFY
    if (answer === 'draftIntro') return [{ kind: 'note', text: DRAFT_INTRO }]
    return TOPIC_ANSWERS[context.topic][answer].filter(
      (segment) => !segment.recordIds || segment.recordIds.every((id) => shared.has(id)),
    )
  }

  function ask(text: string, chip: ChipId | null) {
    // 같은 순간에 두 번 눌러도 한 번만 묻습니다.
    const now = Date.now()
    if (reply.isBusy() || now - lastAnswer.current < 300) return
    lastAnswer.current = now
    const matched = chip ?? matchChip(text)
    const answer: AnswerKey = matched ?? 'clarify'
    countParent('chatQuestions')
    if (!chip) countParent('chatFreeText')
    if (matched === 'easier') countParent('easierRequests')
    if (matched === 'example') countParent('exampleRequests')
    if (matched === 'compare' || matched === 'judge') countParent('refusals')
    reply.run(
      'answer',
      WAIT.reply,
      () => setMsgs((current) => [...current, { id: newId(), role: 'ai', answer }]),
      () => setMsgs((current) => [...current, { id: newId(), role: 'user', text, chip, matched: chip ? null : matched }]),
    )
  }

  function submitInput() {
    const text = input.trim()
    if (!text) return
    ask(text, null)
    setInput('')
  }

  function startDraft(kind: 'compare' | 'judge' | 'default') {
    if (openDraft || reply.isBusy()) return
    const text = QUESTION_DRAFTS[context.topic][kind]
    reply.run('draft', WAIT.reply, () =>
      setMsgs((current) => [
        ...current,
        { id: newId(), role: 'ai', answer: 'draftIntro' },
        { id: newId(), role: 'draft', text, original: text, sent: false },
      ]),
    )
  }

  function updateDraft(id: string, text: string) {
    setMsgs((current) => current.map((msg) => (msg.id === id && msg.role === 'draft' ? { ...msg, text } : msg)))
  }

  function sendDraft(id: string) {
    const target = msgs.find((msg) => msg.id === id)
    if (!target || target.role !== 'draft' || target.sent) return
    const text = target.text.trim()
    if (!text || sending.isBusy()) return
    countParent('questionsSent')
    if (text !== target.original.trim()) countParent('questionsEdited')
    sending.run(id, WAIT.send, () =>
      setMsgs((current) =>
        current.map((msg) => (msg.id === id && msg.role === 'draft' ? { ...msg, text, sent: true } : msg)),
      ),
    )
  }

  function openRecords(ids: string[]) {
    const records = ids.map((id) => shared.get(id)).filter((record): record is SelRecord => Boolean(record))
    if (records.length === 0) return
    countParent('chatRecordOpens')
    onOpenRecords(records)
  }

  return (
    <Sheet
      title="AI에게 묻기"
      layer="z-30"
      full
      onClose={onClose}
      footer={
        <div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3" aria-label="추천 질문">
            {CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => ask(chip.label, chip.id)}
                className="nowrap-label shrink-0 rounded-full bg-step px-3 py-1.5 text-sm font-semibold text-step-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                {chip.label}
              </button>
            ))}
            <button
              type="button"
              disabled={openDraft}
              onClick={() => startDraft('default')}
              className="nowrap-label shrink-0 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-semibold text-ink disabled:opacity-50"
            >
              선생님께 물을 질문 정리
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="chat-input">
              AI에게 물을 질문
            </label>
            <input
              id="chat-input"
              value={input}
              maxLength={200}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
                event.preventDefault()
                submitInput()
              }}
              placeholder="직접 물어보기"
              className="min-w-0 flex-1 rounded-full border border-line bg-card px-4 py-2.5 text-base text-ink outline-none placeholder:text-placeholder focus:border-accent"
            />
            <button
              type="button"
              aria-label="보내기"
              disabled={input.trim().length === 0}
              onClick={submitInput}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-action text-on-action disabled:opacity-40"
            >
              <SendHorizontal className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      }
    >
      <div className="shrink-0 px-5 pb-3">
        <div className="rounded-[18px] bg-card px-4 py-3">
          <p className="text-sm font-semibold text-muted">{context.label}</p>
          {context.text ? <p className="mt-1 text-base leading-7 text-ink">{context.text}</p> : null}
        </div>
      </div>
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-1 pb-5" aria-live="polite">
        <AiBubble segments={WELCOME} shared={shared} onOpen={openRecords} />
        {msgs.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <p className="max-w-[85%] rounded-[18px] rounded-br-[4px] bg-action px-4 py-2 text-base leading-7 text-on-action">
                  {msg.text}
                </p>
                {msg.matched ? (
                  <p className="mt-1 max-w-[85%] text-right text-sm text-muted">
                    가까운 질문으로 답합니다: {CHIP_LABEL[msg.matched]}
                  </p>
                ) : null}
              </div>
            )
          }
          if (msg.role === 'ai') {
            const refusal = msg.answer === 'compare' || msg.answer === 'judge' ? msg.answer : null
            return (
              <AiBubble key={msg.id} segments={segmentsFor(msg.answer)} shared={shared} onOpen={openRecords}>
                {refusal ? (
                  <button
                    type="button"
                    disabled={openDraft}
                    onClick={() => startDraft(refusal)}
                    className="mt-3 rounded-full bg-action px-4 py-2 text-sm font-bold text-on-action disabled:opacity-50"
                  >
                    질문으로 정리하기
                  </button>
                ) : null}
              </AiBubble>
            )
          }
          return (
            <DraftCard key={msg.id} msg={msg} pending={sending.pending === msg.id} onChange={updateDraft} onSend={sendDraft} />
          )
        })}
        {reply.pending ? <TypingBubble className="rounded-[18px] rounded-bl-[4px] bg-card px-4 py-3" /> : null}
      </div>
    </Sheet>
  )
}

function AiBubble({
  segments,
  shared,
  onOpen,
  children,
}: {
  segments: Segment[]
  shared: Map<string, SelRecord>
  onOpen: (ids: string[]) => void
  children?: ReactNode
}) {
  const refIds = [...new Set(segments.flatMap((segment) => (segment.kind === 'record' ? segment.recordIds ?? [] : [])))]
    .filter((id) => shared.has(id))
    .sort((a, b) => (shared.get(a)!.date < shared.get(b)!.date ? -1 : 1))
  return (
    <div className="max-w-[92%] rounded-[18px] rounded-bl-[4px] bg-card px-4 py-3">
      <div className="space-y-3">
        {segments.map((segment, index) => (
          <div key={index}>
            {SEGMENT_LABEL[segment.kind] ? (
              <p className={`mb-0.5 text-sm font-semibold ${segment.kind === 'record' ? 'text-accent' : 'text-muted'}`}>
                {SEGMENT_LABEL[segment.kind]}
              </p>
            ) : null}
            <p className="text-base leading-7 text-ink">{segment.text}</p>
          </div>
        ))}
      </div>
      {refIds.length > 0 ? (
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-sm text-muted">참고한 기록</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {refIds.map((id) => {
              const record = shared.get(id)!
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpen([id])}
                  className="rounded-full bg-soft px-3 py-1 text-sm font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {formatMonthDay(record.date)} {record.activity}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
      {children}
    </div>
  )
}

function DraftCard({
  msg,
  pending,
  onChange,
  onSend,
}: {
  msg: Extract<ChatMsg, { role: 'draft' }>
  pending: boolean
  onChange: (id: string, text: string) => void
  onSend: (id: string) => void
}) {
  if (msg.sent) {
    return (
      <div className="ml-auto max-w-[92%] rounded-[18px] border border-line bg-card px-4 py-3">
        <p className="text-sm font-semibold text-muted">선생님께 남긴 질문</p>
        <p className="mt-1 text-base leading-7 text-ink">{msg.text}</p>
        <p className="mt-2 text-sm text-muted" role="status">
          {SENT_NOTE}
        </p>
      </div>
    )
  }
  return (
    <div className="rounded-[18px] border border-accent bg-card px-4 py-3">
      <label htmlFor={`draft-${msg.id}`} className="text-sm font-semibold text-muted">
        선생님께 남길 질문 · 고칠 수 있습니다
      </label>
      <textarea
        id={`draft-${msg.id}`}
        value={msg.text}
        rows={4}
        maxLength={300}
        onChange={(event) => onChange(msg.id, event.target.value)}
        className="mt-2 w-full resize-none rounded-[12px] border border-line outline-none focus:border-accent bg-soft px-3 py-2 text-base leading-7 text-ink"
      />
      <button
        type="button"
        disabled={msg.text.trim().length === 0}
        onClick={() => onSend(msg.id)}
        className="mt-2 w-full rounded-full bg-action px-4 py-2.5 text-base font-bold text-on-action disabled:opacity-50"
      >
        <PendingLabel pending={pending} label="선생님께 남기기" pendingLabel="남기는 중…" />
      </button>
    </div>
  )
}
