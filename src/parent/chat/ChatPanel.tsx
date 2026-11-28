import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import type { SelRecord } from '../../data/mock.ts'
import { REPORT_RECORD_MAP, shortDate } from '../../data/parentReport.ts'
import {
  ASK_OFFER,
  BASIS_INTRO,
  BASIS_INTRO_SUMMARY,
  BASIS_SUMMARY,
  CHIPS,
  CHIP_LABEL,
  CLARIFY,
  DRAFT_CHIP_LABEL,
  DRAFT_INTRO,
  DRAFT_NOTE,
  QUESTION_DRAFTS,
  REFER_ANSWERS,
  SEGMENT_LABEL,
  SENT_NOTE,
  TOPIC_ANSWERS,
  WELCOME_TEXT,
  type ChipId,
  type Segment,
} from '../../data/mockChat.ts'
import { SHEET_BY_RECORD } from '../../data/mock.ts'
import { countParent } from '../../lib/logParent.ts'
import { ActivitySheet, characterUrl } from '../../ui/index.ts'
import { PendingLabel, TypingBubble, usePending, WAIT } from '../../ui/Loading.tsx'
import { loadThread, matchChip, newId, saveThread, type AnswerKey, type ChatContext, type ChatMsg } from './chatStore.ts'

type ReferKey = 'compare' | 'judge' | 'whom'
const REFER = new Set<AnswerKey>(['compare', 'judge', 'whom'])

const BUBBLE = 'rounded-[4px_18px_18px_18px] bg-lav-t px-3.5 py-3'
const PILL_BTN =
  'nowrap-label shrink-0 rounded-full border border-line-strong bg-white font-bold text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50'

type Props = {
  context: ChatContext
  /** 열자마자 물을 질문 (「이 리포트로 알 수 있는 범위」의 링크에서 열 때). */
  autoAsk?: ChipId
  /** 관찰 기록 시트가 위에 열려 있으면 Esc를 시트에 양보합니다. */
  covered?: boolean
  onOpenRecords: (records: SelRecord[]) => void
  onClose: () => void
  /** 선생님께 질문을 남긴 뒤 (리포트로 돌아가 「선생님께 남겼어요」를 보여 줌). */
  onSent: () => void
}

/** AI에게 묻기 (Figma AI①~④). 리포트 위에 올라오는 바닥 시트 모양이고 폰 화면 전체를 덮습니다. */
export default function ChatPanel({ context, autoAsk, covered = false, onOpenRecords, onClose, onSent }: Props) {
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => loadThread(context.key))
  const msgsRef = useRef(msgs)
  msgsRef.current = msgs
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastAnswer = useRef(0)
  // AI 답·질문 정리는 「입력 중」 말풍선 뒤에, 선생님께 남기기는 버튼 안 점 뒤에 붙습니다.
  const reply = usePending<'answer' | 'draft'>()
  const sending = usePending<string>()
  const coveredRef = useRef(covered)
  coveredRef.current = covered
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    saveThread(context.key, msgs)
  }, [context.key, msgs])

  useEffect(() => {
    const root = scrollRef.current
    if (root) root.scrollTop = root.scrollHeight
  }, [msgs.length, reply.pending])

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus({ preventScroll: true })
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !coveredRef.current) {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previous && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  // 링크에서 열었으면 그 질문을 바로 묻습니다. (개발 모드에서 두 번 돌아도 한 번만 묻도록 다음 틱에)
  useEffect(() => {
    if (!autoAsk) return
    const timer = window.setTimeout(() => {
      ask(CHIP_LABEL[autoAsk], autoAsk)
    }, 0)
    return () => {
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openDraft = msgs.some((msg) => msg.role === 'draft' && !msg.sent)
  const asked = new Set(msgs.flatMap((msg) => (msg.role === 'user' && msg.chip ? [msg.chip] : [])))
  const lastAi = [...msgs].reverse().find((msg) => msg.role === 'ai')
  const offerOpen = Boolean(lastAi && lastAi.role === 'ai' && REFER.has(lastAi.answer) && !lastAi.offerClosed && !openDraft)

  function segmentsFor(answer: AnswerKey): Segment[] {
    if (answer === 'basis') {
      if (context.topic === 'summary') return [{ kind: 'note', text: BASIS_INTRO_SUMMARY }, ...BASIS_SUMMARY]
      return [
        { kind: 'note', text: BASIS_INTRO },
        { kind: 'record', text: context.text ?? '', recordIds: context.recordIds },
      ]
    }
    if (answer === 'compare' || answer === 'judge' || answer === 'whom') return REFER_ANSWERS[answer]
    if (answer === 'clarify') return CLARIFY
    if (answer === 'draftIntro') return [{ kind: 'note', text: DRAFT_INTRO }]
    return TOPIC_ANSWERS[context.topic][answer]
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
    if (matched === 'whom') countParent('whomRequests')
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

  /** 질문 초안 만들기. 칩에서 부르면 사용자 말풍선을 먼저, 「질문으로 정리하기」에서 부르면 카드를 닫고. */
  function startDraft(kind: ReferKey | 'default', fromMsgId?: string) {
    if (openDraft || reply.isBusy()) return
    const text = QUESTION_DRAFTS[context.topic][kind]
    countParent('draftStarts')
    reply.run(
      'draft',
      WAIT.reply,
      () =>
        setMsgs((current) => [
          ...current,
          { id: newId(), role: 'ai', answer: 'draftIntro' },
          { id: newId(), role: 'draft', text, original: text, sent: false },
        ]),
      () =>
        setMsgs((current) =>
          fromMsgId
            ? current.map((msg) => (msg.id === fromMsgId && msg.role === 'ai' ? { ...msg, offerClosed: true } : msg))
            : [...current, { id: newId(), role: 'user', text: DRAFT_CHIP_LABEL, chip: null, matched: null }],
        ),
    )
  }

  function closeOffer(id: string) {
    setMsgs((current) => current.map((msg) => (msg.id === id && msg.role === 'ai' ? { ...msg, offerClosed: true } : msg)))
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
    sending.run(id, WAIT.send, () => {
      // 바로 창이 닫히므로 저장을 효과에 맡기지 않고 여기서 합니다.
      const next = msgsRef.current.map((msg) => (msg.id === id && msg.role === 'draft' ? { ...msg, text, sent: true } : msg))
      saveThread(context.key, next)
      setMsgs(next)
      onSent()
    })
  }

  function openRecords(ids: string[]) {
    const records = ids.map((id) => REPORT_RECORD_MAP.get(id)).filter((record): record is SelRecord => Boolean(record))
    if (records.length === 0) return
    countParent('chatRecordOpens')
    onOpenRecords(records)
  }

  const footerChips = msgs.length > 0 && !offerOpen && !openDraft ? CHIPS.filter((chip) => !asked.has(chip.id)) : []

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ai-chat-title" className="flex h-full flex-col bg-ink/10">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={onClose}
        className="flex h-16 shrink-0 items-end bg-gradient-to-b from-peach-t to-[#fff6f1] px-[18px] pb-2.5 text-left"
      >
        <b className="text-[14.3px] font-bold text-ink opacity-55">하람이의 10월</b>
      </button>
      <div className="sheet-up flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[22px] bg-white">
        <div className="flex shrink-0 justify-center pt-2">
          <span className="h-[5px] w-10 rounded-full bg-line-strong" aria-hidden />
        </div>
        <div className="flex shrink-0 items-center justify-between border-b border-line px-[18px] pt-2.5 pb-3">
          <div className="flex items-center gap-2">
            <img src={characterUrl('cast-mongi')} alt="" aria-hidden className="h-[30px] w-8 object-contain" />
            <h2 id="ai-chat-title" className="text-base font-bold text-ink">
              AI에게 묻기
            </h2>
            <span className="rounded-full bg-lav px-2 text-[11px] font-semibold leading-[18px] text-ink">AI</span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-full px-1 text-sm text-muted focus-visible:outline-2 focus-visible:outline-accent"
          >
            닫기
          </button>
        </div>

        <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 pt-3.5 pb-4" aria-live="polite">
          <div className="shrink-0 rounded-[14px] bg-[#faf9fc] px-3 py-2.5">
            <p className="text-[11.5px] leading-[1.55] font-bold text-muted">지금 보는 내용</p>
            <p className="mt-0.5 text-[13.5px] leading-[1.55] font-bold text-ink">
              {context.label}
              {context.text ? ` · ${context.text}` : ''}
            </p>
          </div>

          {msgs.length === 0 ? (
            <>
              <AiRow>
                <div className={BUBBLE}>
                  <Rich text={WELCOME_TEXT} />
                </div>
              </AiRow>
              {reply.pending ? null : (
                <>
                  <p className="mt-1 text-[13.8px] font-bold text-muted">이런 걸 물어볼 수 있어요</p>
                  <div className="flex flex-wrap gap-1.5" aria-label="추천 질문">
                    {CHIPS.map((chip) => (
                      <button key={chip.id} type="button" onClick={() => ask(chip.label, chip.id)} className={`${PILL_BTN} px-3 py-1.5 text-[14.3px]`}>
                        {chip.label}
                      </button>
                    ))}
                    <button type="button" onClick={() => startDraft('default')} className={`${PILL_BTN} px-3 py-1.5 text-[14.3px]`}>
                      {DRAFT_CHIP_LABEL}
                    </button>
                  </div>
                </>
              )}
            </>
          ) : null}

          {msgs.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex shrink-0 flex-col items-end">
                  <p className="max-w-[280px] rounded-[18px_18px_4px_18px] bg-ink px-3.5 py-2.5 text-[15px] leading-[1.5] text-white">{msg.text}</p>
                  {msg.matched && msg.text.trim() !== CHIP_LABEL[msg.matched] ? (
                    <p className="mt-1 max-w-[85%] text-right text-[13.3px] text-muted">가까운 질문으로 답해요: {CHIP_LABEL[msg.matched]}</p>
                  ) : null}
                </div>
              )
            }
            if (msg.role === 'ai') {
              const refer = REFER.has(msg.answer) ? (msg.answer as ReferKey) : null
              return (
                <Fragment key={msg.id}>
                  <AiRow>
                    <AiBubble segments={segmentsFor(msg.answer)} onOpen={openRecords} />
                  </AiRow>
                  {refer && offerOpen && lastAi?.id === msg.id ? (
                    <div className="step-in ml-9 shrink-0 rounded-[14px] border border-line bg-white px-[15px] py-3">
                      <b className="text-sm font-bold text-ink">{ASK_OFFER.title}</b>
                      <p className="mt-0.5 text-[14.3px] leading-[1.45] text-muted">{ASK_OFFER.body}</p>
                      <div className="mt-2.5 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => startDraft(refer, msg.id)}
                          className="nowrap-label rounded-full bg-ink px-3.5 py-1.5 text-[14.3px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          질문으로 정리하기
                        </button>
                        <button type="button" onClick={() => closeOffer(msg.id)} className={`${PILL_BTN} px-3.5 py-1.5 text-[14.3px]`}>
                          괜찮아요
                        </button>
                      </div>
                    </div>
                  ) : null}
                </Fragment>
              )
            }
            return <DraftCard key={msg.id} msg={msg} pending={sending.pending === msg.id} onChange={updateDraft} onSend={sendDraft} />
          })}

          {reply.pending ? (
            <AiRow>
              <TypingBubble className={`${BUBBLE} w-fit`} />
            </AiRow>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-line px-3.5 pt-2.5 pb-[22px]">
          {footerChips.length > 0 ? (
            <div className="-mx-3.5 mb-2 flex gap-1.5 overflow-x-auto px-3.5" aria-label="추천 질문">
              {footerChips.map((chip) => (
                <button key={chip.id} type="button" onClick={() => ask(chip.label, chip.id)} className={`${PILL_BTN} px-3 py-[5px] text-[13.8px]`}>
                  {chip.label}
                </button>
              ))}
              <button type="button" onClick={() => startDraft('default')} className={`${PILL_BTN} px-3 py-[5px] text-[13.8px]`}>
                {DRAFT_CHIP_LABEL}
              </button>
            </div>
          ) : null}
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
              className="h-11 min-w-0 flex-1 rounded-full border border-line bg-[#faf9fc] px-4 text-sm text-ink outline-none placeholder:text-muted focus:border-ink max-[500px]:text-base"
            />
            <button
              type="button"
              aria-label="보내기"
              disabled={input.trim().length === 0}
              onClick={submitInput}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default"
            >
              <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function AiRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-start gap-2">
      <img src={characterUrl('cast-mongi')} alt="" aria-hidden className="h-7 w-[30px] shrink-0 object-contain" />
      <div className="min-w-0 max-w-[312px] flex-1">{children}</div>
    </div>
  )
}

/** **굵게** 와 줄바꿈(\n)만 아는 작은 글 표시. */
function Rich({ text }: { text: string }) {
  return (
    <p className="text-[15px] leading-[1.65] text-ink">
      {text.split('\n').map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 ? <br /> : null}
          {line.split('**').map((part, index) => (index % 2 === 1 ? <b key={index}>{part}</b> : <Fragment key={index}>{part}</Fragment>))}
        </Fragment>
      ))}
    </p>
  )
}

function AiBubble({ segments, onOpen }: { segments: Segment[]; onOpen: (ids: string[]) => void }) {
  return (
    <div className={`step-in ${BUBBLE}`}>
      {segments.map((segment, index) => {
        const label = SEGMENT_LABEL[segment.kind]
        if (!label) {
          return (
            <div key={index} className={index > 0 ? 'mt-2.5' : ''}>
              <Rich text={segment.text} />
            </div>
          )
        }
        const ids = (segment.recordIds ?? []).filter((id) => REPORT_RECORD_MAP.has(id))
        return (
          <div key={index} className={`rounded-[12px] bg-white px-3 py-2.5 ${index > 0 ? 'mt-2.5' : ''}`}>
            <span
              className="inline-block rounded-full px-[9px] py-0.5 text-[13.3px] leading-5 font-bold"
              style={{ background: label.bg, color: label.fg }}
            >
              {label.text}
            </span>
            {segment.places ? (
              <ul className="mt-1.5">
                {segment.places.map((place) => (
                  <li key={place.name} className="text-[15px] leading-[1.65] text-ink">
                    · <b>{place.name}</b> · {place.how}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-1.5">
                <Rich text={segment.text} />
              </div>
            )}
            {segment.kind === 'record' && ids.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-[5px]">
                {ids.map((id) => (
                  <RecordTag key={id} id={id} onOpen={onOpen} />
                ))}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

function RecordTag({ id, onOpen }: { id: string; onOpen: (ids: string[]) => void }) {
  const record = REPORT_RECORD_MAP.get(id)!
  const sheet = SHEET_BY_RECORD[id]
  return (
    <button
      type="button"
      onClick={() => onOpen([id])}
      className="flex h-[30px] max-w-full items-center gap-1.5 rounded-[10px] border border-line-strong bg-white py-[3px] pr-2 pl-[3px] text-left focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className="block h-[22px] w-[34px] shrink-0 overflow-hidden rounded-[5px] bg-soft" aria-hidden>
        {sheet ? <ActivitySheet id={sheet} label="" className="w-[34px] rounded-none border-0" /> : null}
      </span>
      <span className="nowrap-label truncate text-[13.3px] text-ink">
        {record.activity} · {shortDate(record.date)}
      </span>
    </button>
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
      <div className="ml-9 shrink-0 rounded-[16px] border border-line bg-white px-[15px] py-3.5">
        <p className="text-[13.8px] font-bold text-muted">선생님께 남긴 질문</p>
        <p className="mt-1.5 text-sm leading-[1.6] text-ink">{msg.text}</p>
        <p className="mt-2 flex items-center gap-1 text-[13.8px] font-bold text-[#17603F]" role="status">
          <Check className="size-4" strokeWidth={2.4} aria-hidden />
          {SENT_NOTE}
        </p>
      </div>
    )
  }
  return (
    <div className="step-in ml-9 shrink-0 rounded-[16px] border border-ink bg-white px-[15px] py-3.5">
      <label htmlFor={`draft-${msg.id}`} className="text-[13.8px] font-bold text-muted">
        선생님께 남길 질문 · 고칠 수 있어요
      </label>
      <textarea
        id={`draft-${msg.id}`}
        value={msg.text}
        rows={3}
        maxLength={300}
        onChange={(event) => onChange(msg.id, event.target.value)}
        className="mt-2 block w-full resize-none rounded-[12px] border border-line bg-white px-[13px] py-2.5 text-sm leading-[1.6] text-ink outline-none focus:border-ink max-[500px]:text-base"
      />
      <p className="mt-2 text-[13.8px] text-muted">{DRAFT_NOTE}</p>
      <button
        type="button"
        disabled={msg.text.trim().length === 0}
        onClick={() => onSend(msg.id)}
        className="mt-2.5 flex h-11 w-full items-center justify-center rounded-full bg-ink text-[14.5px] font-bold text-white disabled:opacity-50"
      >
        <PendingLabel pending={pending} label="선생님께 남기기" pendingLabel="남기는 중…" />
      </button>
    </div>
  )
}
