// 학부모 #2 상담 화면 (v0.4): 2-3 상담 안내 · 미리 답하기 → 보낸 뒤 → 2-7 상담 기록 모음 → 2-6 상담일지 공유본.
// 모든 내용은 학부모 쪽 고정 예시 데이터(v04.ts)와 이 기기에서 적은 값만 씁니다.
import { useState, type ReactNode } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AreaId } from '../../data/mock.ts'
import { ActivitySheet, AREA_CHARACTER, AREA_NAME, Character, characterUrl } from '../../ui/index.ts'
import Shell from './Shell.tsx'
import { answeredCount, type ParentState, type RecordTab } from './state.ts'
import { AI_ASK, AREA_RECORDS, ASK_CHIPS, BY_MATERIAL, HISTORY, NEXT_LOOK, NOTES, NOTICE, QUESTIONS, RECORD } from './v04.ts'

/** 영역 옅은 바탕 · 진한 알약 · (공유본) 머리 바탕 */
const AREA_T: Record<AreaId, string> = { mind: 'bg-area-mind-t', self: 'bg-area-self-t', relation: 'bg-area-relation-t', community: 'bg-area-community-t' }
const AREA_PILL: Record<AreaId, string> = { mind: 'bg-area-mind', self: 'bg-area-self', relation: 'bg-area-relation', community: 'bg-area-community' }
const AREA_HEAD: Record<AreaId, { bg: string; border: string }> = {
  mind: { bg: 'bg-[#ffe3d6]', border: 'border-[#ffe3d6]' },
  self: { bg: 'bg-[#e7e1fd]', border: 'border-[#e7e1fd]' },
  relation: { bg: 'bg-[#d6f2e6]', border: 'border-[#d6f2e6]' },
  community: { bg: 'bg-[#fff0c2]', border: 'border-[#fff0c2]' },
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** 영역 캐릭터 (높이만 정하고 비율 유지). */
function AreaChar({ area, h, className = '' }: { area: AreaId; h: number; className?: string }) {
  return (
    <img
      src={characterUrl(AREA_CHARACTER[area])}
      alt=""
      aria-hidden
      draggable={false}
      style={{ height: h, width: 'auto' }}
      className={`block shrink-0 select-none ${className}`}
    />
  )
}

/* ---------------- 2-3 상담 안내 · 미리 답하기 ---------------- */

export function NoticeScreen({
  state,
  onChange,
  onSend,
  pending = false,
}: {
  state: ParentState
  onChange: (next: Partial<ParentState>) => void
  onSend: () => void
  pending?: boolean
}) {
  const ready = answeredCount(state) > 0
  const toggleChip = (chip: string) =>
    onChange({ chips: state.chips.includes(chip) ? state.chips.filter((c) => c !== chip) : [...state.chips, chip] })
  const setSchedule = (value: 'ok' | 'change') => onChange({ schedule: state.schedule === value ? 'none' : value })

  return (
    <Shell
      title="10월 상담 안내"
      back="/new/parent"
      right="1 / 1"
      action={{ label: '보내기', onClick: onSend, disabled: !ready, pending: pending ? '보내는 중…' : null }}
    >
      {/* 상담 안내 카드 */}
      <section className="flex flex-col gap-1.5 rounded-[18px] border border-ink bg-[#2f3a66] p-4 text-white" aria-label="상담 안내">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white px-[9px] py-[3px] text-[11.5px] leading-[1.5] font-bold text-[#2f3a66]">상담 안내</span>
          <span className="text-[13.8px] leading-[1.5] font-bold text-[#d6dcf0]">{NOTICE.arrived}</span>
        </div>
        <h1 data-reset-tap className="touch-manipulation text-[19px] leading-[1.5] font-black">{NOTICE.title}</h1>
        <p className="text-[14px] leading-[1.5] font-medium">{NOTICE.when}</p>
        <p className="text-[14.3px] leading-[1.5] text-[#d6dcf0]">{NOTICE.desc}</p>
        <div className="flex gap-2 pt-1.5">
          <button
            type="button"
            aria-pressed={state.schedule === 'ok'}
            onClick={() => setSchedule('ok')}
            className={`min-w-0 flex-1 rounded-full border border-white bg-white px-3 py-2.5 text-[13.5px] leading-[1.5] font-bold text-[#2f3a66] ${FOCUS}`}
          >
            {state.schedule === 'ok' ? '일정 확인함 ✓' : '일정 확인했어요'}
          </button>
          <button
            type="button"
            aria-pressed={state.schedule === 'change'}
            onClick={() => setSchedule('change')}
            className={`min-w-0 flex-1 rounded-full border px-3 py-2.5 text-[13.5px] leading-[1.5] font-bold ${FOCUS} ${
              state.schedule === 'change' ? 'border-white bg-white/15 text-white' : 'border-[#d6dcf0] text-white'
            }`}
          >
            {state.schedule === 'change' ? '시간 바꾸기 요청함 ✓' : '시간 바꾸기 요청'}
          </button>
        </div>
        {state.schedule !== 'none' ? (
          <p className="pt-1 text-[13.8px] leading-[1.5] text-[#d6dcf0]" role="status">
            {state.schedule === 'ok'
              ? '선생님께 일정을 확인했다고 전했어요.'
              : '선생님께 다른 시간을 여쭤봤어요. 새 시간이 정해지면 알려 드려요.'}
          </p>
        ) : null}
      </section>

      <Link
        to="/new/parent"
        className={`flex items-center gap-2 rounded-[14px] border border-line bg-white px-4 py-3 leading-[1.5] ${FOCUS}`}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-[11.5px] text-muted">{NOTICE.recordHint}</span>
          <span className="text-[14px] font-bold">{NOTICE.recordTitle}</span>
        </span>
        <span aria-hidden className="text-[18px] font-bold">
          ›
        </span>
      </Link>

      {/* 선생님이 여쭤봐요 */}
      <section className="flex flex-col gap-3" aria-labelledby="ask-title">
        <h2 id="ask-title" className="text-[17px] leading-[1.5] font-bold">
          선생님이 여쭤봐요
        </h2>
        <p className="text-[14.3px] leading-[1.5] text-muted">
          집에서의 모습을 알려 주시면 학교에서 본 모습과 상담 때 함께 맞춰 봐요. 아는 만큼만 적어 주세요.
        </p>
        {QUESTIONS.map((group) => (
          <div key={group.area} className={`relative flex flex-col gap-2.5 rounded-[16px] p-[14px] ${AREA_T[group.area]}`}>
            <span className={`self-start rounded-full px-2.5 py-1 text-[13.3px] leading-[1.5] font-bold ${AREA_PILL[group.area]}`}>
              {AREA_NAME[group.area]}
            </span>
            <AreaChar area={group.area} h={46} className="absolute top-2.5 right-[14px]" />
            {group.items.map((item) => {
              const value = state.answers[item.id] ?? ''
              return (
                <label key={item.id} className="flex flex-col gap-1.5">
                  <span className="pr-1 text-[14px] leading-[1.5] font-bold">{item.q}</span>
                  <textarea
                    rows={1}
                    value={value}
                    placeholder="답을 적어 주세요"
                    onChange={(event) => onChange({ answers: { ...state.answers, [item.id]: event.target.value } })}
                    className={`field-sizing-content min-h-[42px] w-full resize-none rounded-[10px] border bg-white px-3 py-2.5 text-[13.5px] leading-[1.5] text-ink placeholder:text-[#a6a1b3] focus:border-ink focus:outline-none ${
                      value.trim() ? 'border-white' : 'border-line'
                    }`}
                  />
                </label>
              )
            })}
          </div>
        ))}
      </section>

      {/* 상담에서 선생님께 궁금한 점 */}
      <section className="flex flex-col gap-2.5 rounded-[16px] border border-ink bg-white p-4" aria-labelledby="q-title">
        <h2 id="q-title" className="text-[16px] leading-[1.5] font-bold">
          상담에서 선생님께 궁금한 점
        </h2>
        <p className="text-[13.8px] leading-[1.5] text-muted">적어 주시면 선생님이 상담 준비에 담아 답을 준비해요.</p>
        <div className="flex flex-wrap gap-1.5">
          {ASK_CHIPS.map((chip) => {
            const on = state.chips.includes(chip)
            return (
              <button
                key={chip}
                type="button"
                aria-pressed={on}
                onClick={() => toggleChip(chip)}
                className={`inline-grid rounded-full px-2.5 py-1 text-[13.3px] leading-[1.5] font-bold whitespace-nowrap ${FOCUS} ${
                  on ? 'bg-ink text-white' : 'bg-soft text-ink hover:bg-line'
                }`}
              >
                {/* 체크 자리를 늘 잡아 두어, 골라도 칩 폭이 그대로입니다(옆 칩이 밀리지 않음). */}
                <span aria-hidden className="invisible col-start-1 row-start-1 inline-flex items-center gap-[3px]">
                  {chip}
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-[3px]">
                  {chip}
                  {on ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                </span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-col gap-[3px] rounded-[10px] bg-[#fff8e1] px-3 py-2.5 leading-[1.5]">
          <span className="text-[11.5px] font-bold text-[#bf6100]">AI에게 묻기에서 남긴 질문 · 함께 보내요</span>
          <span className="text-[13.5px]">{AI_ASK}</span>
        </div>
        <textarea
          rows={1}
          value={state.extra}
          aria-label="궁금한 점 더 적기"
          placeholder="궁금한 점 더 적기"
          onChange={(event) => onChange({ extra: event.target.value })}
          className="field-sizing-content min-h-[42px] w-full resize-none rounded-[10px] border border-line-strong bg-white px-3 py-2.5 text-[13.5px] leading-[1.5] text-ink placeholder:text-[#a6a1b3] focus:border-ink focus:outline-none"
        />
      </section>

      <p className="rounded-[12px] bg-[#eef2fb] px-3.5 py-2.5 text-[13.8px] leading-[1.5] text-[#2f4a86]">
        보내 주신 답과 궁금한 점은 선생님 상담 준비에 들어가요. 상담 때 함께 봐요.
      </p>
    </Shell>
  )
}

/* ---------------- 보낸 뒤 ---------------- */

export function SentScreen({ state, onBack, onNext }: { state: ParentState; onBack: () => void; onNext: () => void }) {
  const answers = Object.values(state.answers).filter((v) => v.trim()).length
  const asks = state.chips.length + 1 + (state.extra.trim() ? 1 : 0)
  return (
    <Shell title="선생님께 보냈어요" back={onBack} action={{ label: '상담 기록 보기', onClick: onNext }}>
      <div className="flex flex-col items-center pt-4 text-center">
        <Character name="emo-joy" size="lg" decorative />
        <h1 data-reset-tap className="mt-3 touch-manipulation text-[19px] font-extrabold">선생님께 답을 보냈어요</h1>
        <p className="mt-1 text-[14.3px] leading-[1.5] text-muted">10월 28일(수) 15:30 상담에서 이 내용을 함께 봐요.</p>
      </div>
      <div className="flex flex-col gap-1 rounded-[16px] border border-line bg-white px-4 py-3.5 leading-[1.5]">
        <b className="text-[15px]">{NOTICE.title}</b>
        <p className="text-[14.3px]">
          집에서의 모습 <b>{answers}개</b> · 궁금한 점 <b>{asks}개</b>
        </p>
        {state.chips.length ? <p className="text-[13.8px] text-muted">{state.chips.join(', ')}</p> : null}
      </div>
      <p className="rounded-[12px] bg-[#eef2fb] px-3.5 py-2.5 text-[13.8px] leading-[1.5] text-[#2f4a86]">
        상담이 끝나면 선생님이 정리한 상담일지가 「상담 기록」에 들어와요.
      </p>
    </Shell>
  )
}

/* ---------------- 2-7 상담 기록 모음 ---------------- */

export function HistoryScreen({ addedCount, onBack, onOpen }: { addedCount: number; onBack: () => void; onOpen: () => void }) {
  return (
    <Shell title="상담 기록" back={onBack} action={{ label: '10월 상담 자세히', onClick: onOpen }}>
      <div className="flex flex-col gap-1 rounded-[16px] border border-line bg-[#faf9fc] px-4 py-3.5 leading-[1.5]">
        <b className="text-[15px]">{NEXT_LOOK.title}</b>
        <p className="text-[13.8px]">{NEXT_LOOK.text}</p>
        <p className="text-[13.8px] text-muted">{NEXT_LOOK.chain}</p>
      </div>
      <h1 data-reset-tap className="touch-manipulation text-[17px] leading-[26px] font-extrabold tracking-[-0.02em]">하람이 상담 기록</h1>
      <ol className="grid grid-cols-[44px_1fr] gap-2.5">
        {HISTORY.map((item) => {
          const head = (
            <div className="flex items-center gap-2">
              <b className="min-w-0 flex-1 truncate text-[15px] leading-[23px]">{item.title}</b>
              {item.open ? (
                <>
                  <span className="shrink-0 rounded-full bg-hl px-[9px] py-[3px] text-[11.5px] leading-[1.5] font-bold text-[#bf6100]">
                    덧붙인 기록 {NOTES.length + addedCount}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                </>
              ) : null}
            </div>
          )
          const inner = (
            <>
              {head}
              <div className="pt-1 text-[13.5px] leading-[21px]">{item.line}</div>
              {item.areas.length ? (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.areas.map((area) => (
                    <span key={area} className={`rounded-full px-[11px] py-[3px] text-[13.8px] leading-[19px] font-semibold ${AREA_PILL[area]}`}>
                      {AREA_NAME[area]}
                    </span>
                  ))}
                </div>
              ) : null}
            </>
          )
          return (
            <li key={item.id} className="contents">
              <div className="text-center">
                <b className="block text-[19px] leading-[29px]">{item.day}</b>
                <div className="text-[14.3px] leading-5 text-muted">{item.month}</div>
              </div>
              {item.open ? (
                <button
                  type="button"
                  onClick={onOpen}
                  className={`self-start rounded-[16px] border border-ink bg-white px-3.5 py-3 text-left shadow-pick ${FOCUS}`}
                >
                  {inner}
                </button>
              ) : (
                <div className="rounded-[16px] border border-line bg-white px-3.5 py-3">{inner}</div>
              )}
            </li>
          )
        })}
      </ol>
    </Shell>
  )
}

/* ---------------- 2-6 상담일지 공유본 ---------------- */

const TABS: { id: RecordTab; label: string }[] = [
  { id: 'summary', label: '요약' },
  { id: 'material', label: '자료별' },
  { id: 'todo', label: '할 일' },
]

function todayLabel() {
  const d = new Date()
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function RecordScreen({
  state,
  onChange,
  onTab,
  onBack,
  onConfirm,
  pending = false,
}: {
  state: ParentState
  onChange: (next: Partial<ParentState>) => void
  onTab: (tab: RecordTab) => void
  onBack: () => void
  onConfirm: () => void
  pending?: boolean
}) {
  const tab = state.tab
  return (
    <Shell
      title="10월 상담"
      back={onBack}
      right={RECORD.dateLabel}
      scrollKey={tab}
      action={{ label: '확인했어요', onClick: onConfirm, pending: pending ? '전하는 중…' : null }}
    >
      <div className="flex flex-col gap-1 rounded-[16px] border border-line bg-[#faf9fc] px-4 py-3.5 leading-[1.5]">
        <b className="text-[15px]">{RECORD.title}</b>
        <p className="text-[13.8px] text-muted">{RECORD.meta}</p>
        <p className="text-[13.8px]">{RECORD.topic}</p>
      </div>

      <div className="flex gap-1.5" role="tablist" aria-label="상담일지 보기">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => onTab(t.id)}
            className={`rounded-full px-3.5 py-[5px] text-[14.3px] leading-5 font-semibold ${FOCUS} ${
              tab === t.id ? 'bg-ink text-white' : 'bg-soft text-ink hover:bg-line'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'summary' ? (
        <>
          <div className="flex flex-col gap-1.5 rounded-[16px] bg-lav-t px-4 py-3.5 leading-[1.5] font-bold">
            <span className="text-[13.8px] text-[#4b3fb0]">{RECORD.seenLabel}</span>
            <p className="text-[15px]">{RECORD.seen}</p>
          </div>

          <div className="flex flex-col items-center rounded-[16px] border border-ink bg-lav-t p-[18px] text-center shadow-pick">
            <AreaChar area={RECORD.decidedArea} h={80} />
            <h2 className="pt-1.5 text-[17px] leading-[26px] font-black tracking-[-0.02em]">{RECORD.decidedTitle}</h2>
            <p className="pt-1.5 text-[14.5px] leading-[22px]">{RECORD.decided}</p>
          </div>

          <section className="flex flex-col gap-2.5" aria-labelledby="area-title">
            <h2 id="area-title" className="text-[16px] leading-[1.5] font-bold">
              영역별로 본 하람이
            </h2>
            {AREA_RECORDS.map((rec) => (
              <article key={rec.area} className={`overflow-hidden rounded-[16px] border-2 bg-white ${AREA_HEAD[rec.area].border}`}>
                <div className={`flex flex-col gap-[3px] px-3.5 py-3 ${AREA_HEAD[rec.area].bg}`}>
                  <div className="flex items-center gap-1.5">
                    <AreaChar area={rec.area} h={24} />
                    <span className="text-[13.8px] leading-[1.5] font-bold">{AREA_NAME[rec.area]}</span>
                  </div>
                  <h3 className="text-[15.5px] leading-[1.5] font-black">{rec.head}</h3>
                </div>
                <div className="flex flex-col gap-2 px-3.5 pt-3 pb-3.5">
                  <Where label="학교에서">{rec.school}</Where>
                  <Where label="집에서">{rec.home}</Where>
                  <div className="flex flex-col gap-0.5 border-t border-[#ece9f2] pt-3 pb-2 leading-[1.5]">
                    {rec.keep ? (
                      <>
                        <span className="text-[11.5px] font-bold text-muted">지금처럼 이어 가요</span>
                        <p className="text-[13.5px]">{rec.todo}</p>
                      </>
                    ) : (
                      <>
                        <span className="text-[11.5px] font-bold text-[#14543a]">집에서 함께 해 볼 것</span>
                        <p className="text-[13.5px] font-bold">{rec.todo}</p>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>

          <h2 className="text-[16px] leading-[1.5] font-bold">함께 본 자료 {RECORD.materials.length}</h2>
          <div className="flex gap-2 rounded-[16px] border border-line bg-white px-3.5 py-3">
            {RECORD.materials.map((sheet) => (
              <ActivitySheet key={sheet} id={sheet} className="w-[110px]" />
            ))}
          </div>

          <NextLook />
          <AddNotes state={state} onChange={onChange} />
        </>
      ) : tab === 'material' ? (
        <>
          {RECORD.materials.map((sheet) => {
            const m = BY_MATERIAL[sheet]
            return (
              <article key={sheet} className="flex flex-col gap-2 rounded-[16px] border border-line bg-white px-4 py-3.5">
                <ActivitySheet id={sheet} />
                <h2 className="pt-0.5 text-[15px] leading-[1.5] font-bold">{m.name}</h2>
                <Where label="학교에서">{m.school}</Where>
                <Where label="집에서">{state.answers.s1?.trim() || AREA_RECORDS[1].home}</Where>
                <div className="flex flex-col gap-0.5 border-t border-[#ece9f2] pt-3 leading-[1.5]">
                  <span className="text-[11.5px] font-bold text-muted">상담에서 나눈 내용</span>
                  <p className="text-[13.5px]">{m.talk}</p>
                </div>
              </article>
            )
          })}
          <AddNotes state={state} onChange={onChange} />
        </>
      ) : (
        <>
          <section className="flex flex-col gap-2 rounded-[16px] border border-line bg-white px-4 py-3.5" aria-labelledby="todo-title">
            <h2 id="todo-title" className="text-[16px] leading-[1.5] font-bold">
              집에서 함께 해 볼 것
            </h2>
            {AREA_RECORDS.map((rec, i) => (
              <div key={rec.area} className={`flex items-start gap-2.5 pt-2 leading-[1.5] ${i ? 'border-t border-[#ece9f2]' : ''}`}>
                <AreaChar area={rec.area} h={24} className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="text-[11.5px] font-bold text-muted">
                    {AREA_NAME[rec.area]}
                    {rec.keep ? ' · 지금처럼 이어 가요' : ''}
                  </span>
                  <p className={`text-[13.5px] ${rec.keep ? '' : 'font-bold'}`}>{rec.todo}</p>
                </div>
              </div>
            ))}
          </section>
          <NextLook />
          <AddNotes state={state} onChange={onChange} />
        </>
      )}
    </Shell>
  )
}

function Where({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="shrink-0 rounded-[6px] bg-soft px-2 py-0.5 text-[11.5px] leading-[1.5] font-bold text-muted">{label}</span>
      <p className="min-w-0 flex-1 text-[13.5px] leading-[1.5]">{children}</p>
    </div>
  )
}

function NextLook() {
  return (
    <div className="flex flex-col gap-1 rounded-[16px] bg-[#eef2fb] px-4 py-3.5 leading-[1.5]">
      <span className="text-[13.8px] font-bold text-[#2f4a86]">다음 상담 때 다시 볼 것</span>
      <p className="text-[13.5px]">{RECORD.nextLook}</p>
    </div>
  )
}

/** 상담 뒤 덧붙이기: 남기기는 이 기기에서만 목록 아래에 붙습니다. */
function AddNotes({ state, onChange }: { state: ParentState; onChange: (next: Partial<ParentState>) => void }) {
  const [draft, setDraft] = useState('')
  const ready = draft.trim().length > 0
  function submit() {
    if (!ready) return
    onChange({ notes: [...state.notes, { date: todayLabel(), who: '어머니', text: draft.trim() }] })
    setDraft('')
  }
  return (
    <section className="flex flex-col gap-2 rounded-[16px] border border-line bg-white px-4 py-3.5" aria-labelledby="add-title">
      <h2 id="add-title" className="text-[14px] leading-[1.5] font-bold">
        상담 뒤 덧붙이기
      </h2>
      <p className="text-[13.8px] leading-[1.5] text-muted">집에서 해 본 것, 달라진 점을 남기면 선생님 상담일지에 이어져요.</p>
      {[...NOTES, ...state.notes].map((note, i) => (
        <div key={i} className="flex flex-col gap-0.5 rounded-[10px] bg-[#faf9fc] px-3 py-2 leading-[1.5]">
          <span className="text-[11.5px] font-bold text-muted">
            {note.date} · {note.who}
          </span>
          <p className="text-[14.3px]">{note.text}</p>
        </div>
      ))}
      <form
        className="flex items-center gap-2 rounded-[12px] border border-line-strong bg-white py-2.5 pr-2.5 pl-3 focus-within:border-ink"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="선생님께 덧붙일 말"
          placeholder="선생님께 덧붙일 말"
          className="min-w-0 flex-1 bg-transparent text-[14.3px] leading-[1.5] text-ink placeholder:text-[#a6a1b3] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!ready}
          className={`shrink-0 rounded-full bg-ink px-[9px] py-[3px] text-[11.5px] leading-[1.5] font-bold text-white disabled:opacity-40 ${FOCUS}`}
        >
          남기기
        </button>
      </form>
    </section>
  )
}
