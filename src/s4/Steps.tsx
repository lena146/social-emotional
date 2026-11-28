import { useId, useState } from 'react'
import { Check as CheckIcon, ChevronRight } from 'lucide-react'
import { Character, characterUrl } from '../ui/index.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { currentNext, type S4State } from './state.ts'
import { Check, FOCUS, Label } from './ui.tsx'
import {
  CHILD_WORDS_PLACEHOLDER,
  DIRECTION,
  DOT,
  LEGEND,
  MONTH,
  MONTH_LOG,
  NEXT_GROUPS,
  REACTIONS,
  REFLECT_QUESTION,
  SCENES,
  STUDENT_NAME,
  TEACHER_QUESTION_PLACEHOLDER,
  WEEK,
  WEEK_FILL,
  WEEK_REVIEW,
  WEEK_SUMMARY,
  type NextOption,
} from './v04.ts'

type StepProps = { state: S4State; patch: (change: Partial<S4State>) => void }

const CARD = 'rounded-2xl border border-line bg-card'
const PICKED = 'rounded-2xl border border-ink shadow-pick'
const INPUT = `block w-full resize-none rounded-input border border-line bg-[#FAF9FC] px-[13px] py-[10px] text-[14px] leading-[22px] text-ink placeholder:text-muted ${FOCUS}`
const H2 = 'text-[17px] leading-[27px] font-extrabold tracking-[-0.02em]'

// ---------- 4-1 오늘의 실천 ----------

function WeekStrip() {
  return (
    <section aria-label="이번 주 실천" className="rounded-card border border-line bg-card px-[15px] pt-[13px] pb-3">
      <div className="flex items-center justify-between">
        <Label as="h2">이번 주 실천</Label>
        <span className="text-[13.8px] text-muted">{WEEK_SUMMARY}</span>
      </div>
      <ol className="mt-2.5 flex justify-between">
        {WEEK.map((day) => (
          <li key={day.day} className="flex w-[30px] flex-col items-center gap-1">
            <span
              className={`grid size-[30px] place-items-center rounded-full text-[11px] font-bold ${day.today ? 'border border-ink bg-white' : ''}`}
              style={day.today ? undefined : { background: day.mark ? WEEK_FILL[day.mark] : '#faf9fc' }}
              aria-label={`${day.dow}요일 ${day.day}일${day.today ? ' 오늘' : ''}${day.mark ? ' · 실천함' : ''}`}
            >
              <span aria-hidden>{day.day}</span>
            </span>
            <span aria-hidden className="text-[11px] leading-[18px] text-muted">
              {day.dow}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function ChooseStep({ state, patch, onConfirm }: StepProps & { onConfirm: () => void }) {
  return (
    <>
      <WeekStrip />
      <div className="rounded-card border border-ink bg-[#2f3a66] px-[15px] py-[13px] shadow-pick">
        <p className="text-[13.8px] leading-5 font-bold text-[#d6dcf0]">{DIRECTION.label}</p>
        <p className="text-[16px] leading-[25px] font-bold text-white">{DIRECTION.text}</p>
      </div>
      <div className="flex items-center justify-between">
        <h2 className={H2}>오늘 해 볼 실천</h2>
        <span className="text-[13.8px] text-muted">옆으로 넘겨요</span>
      </div>
      <div
        role="radiogroup"
        aria-label="오늘 해 볼 실천"
        className="-mr-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pr-4 pb-1 [scrollbar-width:none]"
      >
        {SCENES.map((scene) => {
          const on = state.scene === scene.id
          return (
            <button
              key={scene.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => patch({ scene: scene.id, nextIndex: null })}
              className={`w-[200px] shrink-0 snap-start overflow-hidden rounded-card border bg-card text-left ${on ? 'border-ink' : 'border-line'} ${FOCUS}`}
            >
              <img src={characterUrl(scene.image)} alt="" className="block h-[118px] w-full object-cover" />
              <span className="block px-3 pt-2.5 pb-2.5">
                <span className="flex items-center gap-1.5">
                  <Check on={on} />
                  <b className="text-[14px] leading-[22px]">{scene.title}</b>
                </span>
                <span className="mt-1 block truncate text-[13.8px] leading-5 text-muted">{scene.desc}</span>
              </span>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        disabled={!state.scene}
        onClick={onConfirm}
        className={`min-h-11 w-full rounded-full bg-action text-[14.5px] font-bold text-on-action disabled:opacity-40 ${FOCUS}`}
      >
        이 실천으로 정하기
      </button>
    </>
  )
}

// ---------- 4-2 반응 남기기 ----------

function SkipFace() {
  return (
    <span className="flex h-[72px] items-center justify-center" aria-hidden>
      <svg viewBox="0 0 40 40" width="40" height="40">
        <circle cx="20" cy="20" r="17" fill="#F3F1F6" />
        <path d="M13 13.5l8.5 6.5-8.5 6.5zM21 13.5l8.5 6.5-8.5 6.5z" fill="#9A97A8" />
      </svg>
    </span>
  )
}

export function ReactionStep({ state, patch }: StepProps) {
  const scene = SCENES.find((item) => item.id === state.scene)
  const wordsId = useId()
  return (
    <>
      <div className="rounded-2xl bg-[#FAF9FC] px-3.5 py-3">
        <Label>오늘의 실천</Label>
        <b className="text-[15px] leading-6">{scene?.full}</b>
      </div>
      <h2 className={H2}>{STUDENT_NAME}이는 어땠나요?</h2>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={`${STUDENT_NAME}이의 반응`}>
        {REACTIONS.map((reaction) => {
          const on = state.reaction === reaction.id
          return (
            <button
              key={reaction.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => patch({ reaction: reaction.id })}
              className={`flex h-[121px] flex-col items-center pt-[13px] text-center ${on ? `${PICKED} bg-lav-t` : CARD} ${FOCUS}`}
            >
              {reaction.face ? <Character name={reaction.face} size="md" decorative /> : <SkipFace />}
              <b className="text-[13.5px] leading-[21px]">{reaction.label}</b>
            </button>
          )
        })}
      </div>
      {state.reaction !== 'skipped' ? (
        <div className="flex flex-col gap-3">
          <label htmlFor={wordsId} className="text-[13.8px] leading-5 font-bold text-muted">
            아이가 한 말 한 줄 (선택)
          </label>
          <input
            id={wordsId}
            value={state.childWords}
            maxLength={100}
            onChange={(event) => patch({ childWords: event.target.value })}
            placeholder={CHILD_WORDS_PLACEHOLDER}
            className={`${INPUT} min-h-11`}
          />
        </div>
      ) : null}
    </>
  )
}

// ---------- 4-3 돌아보기 ----------

const DOW = ['월', '화', '수', '목', '금', '토', '일']

function DayCell({ day, mark, label }: { day: number; mark?: keyof typeof DOT; label: string }) {
  const name = mark ? LEGEND.find((item) => item.id === mark)?.label : null
  return (
    <div
      aria-label={`${label} ${day}일${name ? ` · ${name}` : ''}`}
      className={`flex aspect-square flex-col items-center justify-center gap-[5px] rounded-[9px] ${mark ? 'bg-lav-t' : 'bg-[#FAF9FC]'}`}
    >
      <span aria-hidden className={`text-[11px] leading-[14px] ${mark ? 'font-bold text-ink' : 'text-muted'}`}>
        {day}
      </span>
      {mark ? <i aria-hidden className="block size-1.5 rounded-full" style={{ background: DOT[mark] }} /> : null}
    </div>
  )
}

export function ReflectStep({ state, patch }: StepProps) {
  const [view, setView] = useState<'month' | 'week'>('month')
  const days = Object.values(MONTH_LOG)
  const said = days.filter((value) => value === 'said').length
  const lead = (new Date(MONTH.year, MONTH.month - 1, 1).getDay() + 6) % 7 // 월요일 시작
  const last = new Date(MONTH.year, MONTH.month, 0).getDate()
  const answerId = useId()

  return (
    <>
      <div className={`${PICKED} bg-lav-t px-[17px] py-[15px]`}>
        <Label>{MONTH.label} 실천 기록</Label>
        <p className="text-[19px] leading-[30px] font-extrabold">{days.length}번 실천했어요</p>
        <p className="text-[14.3px] leading-[21px] text-muted">그중 마음을 말로 꺼낸 날 {said}번</p>
      </div>
      <section aria-label={view === 'month' ? `${MONTH.label} 달력` : '이번 주'} className={`${CARD} px-[13px] pt-[13px] pb-3`}>
        <div className="flex items-center justify-between">
          <b className="text-[15px] leading-6">{view === 'month' ? MONTH.label : '이번 주 · 10월 26일 ~ 11월 1일'}</b>
          <button
            type="button"
            onClick={() => setView(view === 'month' ? 'week' : 'month')}
            className={`rounded text-[14.3px] text-muted hover:text-ink ${FOCUS}`}
          >
            {view === 'month' ? '이번 주 ›' : `${MONTH.label} 전체 ›`}
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-7 gap-[5px]">
          {DOW.map((day) => (
            <span key={day} aria-hidden className="text-center text-[14.3px] leading-5 text-muted">
              {day}
            </span>
          ))}
          {view === 'month' ? (
            <>
              {Array.from({ length: lead }, (_, i) => (
                <span key={`b${i}`} />
              ))}
              {Array.from({ length: last }, (_, i) => (
                <DayCell key={i} day={i + 1} mark={MONTH_LOG[i + 1]} label={`${MONTH.month}월`} />
              ))}
            </>
          ) : (
            WEEK.map((day) => <DayCell key={day.day} day={day.day} mark={day.mark} label={day.day < 26 ? '11월' : `${MONTH.month}월`} />)
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[13.3px] text-muted">
          {LEGEND.map((item) => (
            <span key={item.id} className="flex items-center gap-1">
              <span aria-hidden className="size-2 rounded-full" style={{ background: DOT[item.id] }} />
              {item.label}
            </span>
          ))}
        </div>
      </section>
      <div className={`${CARD} px-[17px] py-[15px]`}>
        <Label>돌아볼 질문</Label>
        <label htmlFor={answerId} className="block text-[15px] leading-6 font-bold">
          {REFLECT_QUESTION}
        </label>
        <textarea
          id={answerId}
          rows={1}
          maxLength={300}
          value={state.reflect}
          onChange={(event) => patch({ reflect: event.target.value })}
          placeholder="답하고 싶은 것만 적어요"
          className={`${INPUT} mt-2 field-sizing-content min-h-11`}
        />
      </div>
    </>
  )
}

// ---------- 4-4 다음 정하기 ----------

const TONE = {
  keep: { on: 'border-[1.5px] border-[#6fcba3] bg-mint-t', dot: '#14543a', sub: 'text-[#14543a]' },
  change: { on: 'border-[1.5px] border-[#a99ceb] bg-lav-t', dot: '#4b3fb0', sub: 'text-[#4b3fb0]' },
} as const

function PickDot({ on, color }: { on: boolean; color: string }) {
  return (
    <span
      aria-hidden
      className="mt-px grid size-[22px] shrink-0 place-items-center rounded-full"
      style={on ? { background: color } : { background: '#fff', border: '1.5px solid #c9c4d6' }}
    >
      {on ? <CheckIcon className="size-3 text-white" strokeWidth={3} /> : null}
    </span>
  )
}

function OptionCard({ option, on, tone, onToggle }: { option: NextOption; on: boolean; tone: keyof typeof TONE; onToggle: () => void }) {
  const style = TONE[tone]
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={option.swap ? `${option.swap.from} 대신 ${option.swap.to}로 묻기` : undefined}
      onClick={onToggle}
      className={`w-full rounded-[14px] px-[13px] py-[13px] text-left ${on ? style.on : 'border-[1.5px] border-transparent bg-[#FAF9FC]'} ${FOCUS}`}
    >
      {option.swap ? (
        <>
          <span className="flex items-center gap-2">
            <PickDot on={on} color={style.dot} />
            <s className="text-[14px] text-[#a6a1b3]">{option.swap.from}</s>
            <b aria-hidden className="text-[14px] text-[#4b3fb0]">
              →
            </b>
            <span className="rounded-lg bg-white px-2.5 py-1 text-[14.5px] font-black">{option.swap.to}</span>
          </span>
          <span className="mt-2 block text-[13.8px] leading-[19px] text-[#3a3650]">{option.desc}</span>
        </>
      ) : (
        <span className="flex gap-2.5">
          <PickDot on={on} color={style.dot} />
          <span className="min-w-0">
            <b className="block text-[14.5px] leading-[22px]">{option.title}</b>
            <span className="mt-[3px] block text-[13.8px] leading-[19px] text-[#3a3650]">{option.desc}</span>
          </span>
        </span>
      )}
    </button>
  )
}

export function NextStep({ state, patch, onSwap }: StepProps & { onSwap: () => void }) {
  const next = currentNext(state)
  const scene = SCENES.find((item) => item.id === next.scene)
  const questionId = useId()

  function toggle(id: string) {
    patch({ picks: state.picks.includes(id) ? state.picks.filter((item) => item !== id) : [...state.picks, id] })
  }

  return (
    <>
      <section className="flex items-center gap-2.5 rounded-[20px] border-[1.5px] border-ink bg-peach-t py-[17px] pr-4 pl-[17px]">
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-white px-2.5 py-1 text-[11.5px] leading-[17px] font-bold">{WEEK_REVIEW.chip}</span>
          <h2 className="mt-1.5 text-[17px] leading-[26px] font-black">{WEEK_REVIEW.title}</h2>
          <p className="mt-1.5 text-[13.8px] leading-[19px] text-muted">{WEEK_REVIEW.desc}</p>
        </div>
        <img src={characterUrl('emo-joy')} alt="" className="h-[76px] w-auto shrink-0" />
      </section>

      {NEXT_GROUPS.map((group) => (
        <section key={group.id} aria-label={group.title} className="rounded-card border border-line bg-card px-4 pt-4 pb-4">
          <div className="flex items-center gap-2.5">
            <img src={characterUrl(group.char)} alt="" className="h-[42px] w-[30px] object-contain" />
            <div>
              <h3 className="text-[15.5px] leading-[23px] font-bold">{group.title}</h3>
              <p className={`text-[13.3px] leading-[18px] font-medium ${TONE[group.id].sub}`}>{group.sub}</p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {group.options.map((option) => (
              <OptionCard key={option.id} option={option} tone={group.id} on={state.picks.includes(option.id)} onToggle={() => toggle(option.id)} />
            ))}
          </div>
        </section>
      ))}

      <section aria-label="다음 주에 해 볼 실천" className="rounded-[20px] border-[1.5px] border-[#e8b93a] bg-[#fff8e1] px-[17px] pt-[19px] pb-[17px]">
        <div className="flex gap-1.5">
          <span className="rounded-full bg-ink px-2.5 py-1 text-[11.5px] leading-[17px] font-bold text-white">다음 주에 해 볼 실천</span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11.5px] leading-[17px] font-bold text-[#4b3fb0]">✦ 추천</span>
        </div>
        <h3 className="mt-3 text-[18px] leading-[27px] font-black">{next.title}</h3>
        {scene ? <img src={characterUrl(scene.image)} alt="" className="mt-3 block h-[192px] w-full object-cover" /> : null}
        <ul className="mt-3 flex gap-1.5" aria-label="실천 정보">
          {next.chips.map((chip) => (
            <li key={chip} className="rounded-full bg-white px-2.5 py-1 text-[11.5px] leading-[17px] font-bold">
              {chip}
            </li>
          ))}
        </ul>
        <h4 className="mt-3 text-[14.3px] leading-5 font-bold">이렇게 해 보세요</h4>
        <ol className="mt-3 flex flex-col gap-3">
          {next.steps.map((step, index) => (
            <li key={step} className="flex items-center gap-2.5">
              <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e8b93a] text-[13.3px] font-bold">
                {index + 1}
              </span>
              <span className="text-[13.5px] leading-5 font-medium">{step}</span>
            </li>
          ))}
        </ol>
        {next.school ? (
          <p className="mt-3 rounded-xl bg-mint-t px-3 py-2.5 text-[13.8px] leading-[19px] font-bold text-[#14543a]">{next.school}</p>
        ) : null}
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={onSwap} className={`rounded text-[14.3px] leading-5 font-bold text-muted hover:text-ink ${FOCUS}`}>
            다른 실천으로 바꾸기 ›
          </button>
        </div>
      </section>

      <div className={`${CARD} rounded-[14px]`}>
        <button
          type="button"
          aria-expanded={state.askOpen}
          aria-controls={questionId}
          onClick={() => {
            const open = !state.askOpen
            patch({ askOpen: open })
            if (open) window.setTimeout(() => document.getElementById(questionId)?.focus(), 0)
          }}
          className={`flex min-h-[52px] w-full items-center justify-between rounded-[14px] px-[17px] text-left text-[14px] font-bold ${FOCUS}`}
        >
          선생님께 물을 질문으로 남기기
          <ChevronRight className={`size-[18px] transition-transform ${state.askOpen ? 'rotate-90' : ''}`} strokeWidth={2.6} aria-hidden />
        </button>
        {state.askOpen ? (
          <div className="px-[17px] pb-[15px]">
            <label htmlFor={questionId} className="sr-only">
              선생님께 물을 질문
            </label>
            <textarea
              id={questionId}
              rows={3}
              maxLength={300}
              value={state.teacherQuestion}
              onChange={(event) => patch({ teacherQuestion: event.target.value })}
              placeholder={TEACHER_QUESTION_PLACEHOLDER}
              className={INPUT}
            />
            <p className="mt-1.5 text-[13.3px] text-muted">다음 상담 때 물어볼 수 있게 여기에 적어 둬요.</p>
          </div>
        ) : null}
      </div>
    </>
  )
}

// ---------- 완료 ----------

export function DoneStep({ state }: { state: S4State }) {
  const next = currentNext(state)
  const picked = NEXT_GROUPS.flatMap((group) => group.options.filter((option) => state.picks.includes(option.id)))
  const asked = state.teacherQuestion.trim()
  return (
    <div className="flex flex-col items-center gap-3 pt-4 text-center">
      <Character name="emo-joy" size="lg" decorative />
      <h2 className="text-xl font-extrabold">다음 주 실천을 정했어요</h2>
      <div className={`${CARD} w-full px-4 py-3.5 text-left`}>
        <Label>다음 주에 해 볼 실천</Label>
        <p className="mt-1 font-bold">{next.title}</p>
        {picked.length > 0 ? (
          <>
            <p className="mt-3 text-[13.8px] font-bold text-muted">이번 주에서 가져갈 점</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {picked.map((option) => (
                <span key={option.id} className="rounded-full bg-soft px-3 py-1 text-[13.3px] font-semibold">
                  {option.swap ? `${option.swap.to}로 묻기` : option.title}
                </span>
              ))}
            </div>
          </>
        ) : null}
        {asked ? <p className="mt-3 text-[13.8px] text-muted">다음 상담 때 물어볼 질문을 적어 두었어요.</p> : null}
      </div>
      <div className="w-full pt-2">
        <TaskEnd current="/new/s4/parent" wide />
      </div>
    </div>
  )
}
