import { useId } from 'react'
import { Check as CheckIcon } from 'lucide-react'
import {
  CHILD_WORDS_PLACEHOLDER,
  DIRECTION,
  LEGEND,
  MONTH,
  NEXT_GROUPS,
  NEXT_PRACTICES,
  PAST_LOG,
  REACTIONS,
  REACTION_DOT,
  REFLECT_QUESTION,
  SCENES,
  STUDENT_NAME,
  TEACHER_QUESTION_PLACEHOLDER,
  type ReactionId,
} from '../data/mockS4.ts'
import { Character, characterUrl } from '../ui/index.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { defaultNextIndex, type S4State } from './state.ts'
import { Check, FOCUS, Label } from './ui.tsx'

type StepProps = { state: S4State; patch: (change: Partial<S4State>) => void }

const CARD = 'rounded-2xl border border-line bg-card'
const EM = 'rounded-2xl border-[1.5px] border-ink shadow-pick'
const INPUT = `block w-full resize-none rounded-input border border-line bg-[#FAF9FC] px-3 py-2.5 text-[14px] leading-6 text-ink placeholder:text-muted ${FOCUS}`

function DirectionCard() {
  return (
    <div className={`${EM} bg-lav-t px-4 py-3.5`}>
      <Label>{DIRECTION.label}</Label>
      <p className="mt-0.5 text-lg leading-snug font-extrabold">{DIRECTION.text}</p>
    </div>
  )
}

// ---------- P4a 오늘의 실천 ----------

export function ChooseStep({ state, patch }: StepProps) {
  return (
    <>
      <DirectionCard />
      <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">오늘 해 볼 실천 하나를 골라 주세요</h2>
      {SCENES.map((scene) => {
        const on = state.scene === scene.id
        return (
          <button
            key={scene.id}
            type="button"
            aria-pressed={on}
            onClick={() => patch({ scene: scene.id, nextIndex: null })}
            className={`overflow-hidden text-left ${on ? `${EM} bg-card` : `${CARD} flex`} ${FOCUS}`}
          >
            {on ? (
              <>
                <img src={characterUrl(scene.image)} alt="" className="block aspect-[320/200] w-full" />
                <span className="block px-3.5 py-3">
                  <span className="flex items-center gap-2.5">
                    <Check on />
                    <b className="text-[15px]">{scene.title}</b>
                  </span>
                  <span className="mt-1 block pl-[30px] text-[13px] text-muted">{scene.desc}</span>
                </span>
              </>
            ) : (
              <>
                <img src={characterUrl(scene.image)} alt="" className="block aspect-[320/200] w-[130px] shrink-0 self-center" />
                <span className="block min-w-0 px-3 py-2.5">
                  <b className="block text-[14.5px]">{scene.title}</b>
                  <span className="block text-[13px] text-muted">{scene.desc}</span>
                </span>
              </>
            )}
          </button>
        )
      })}
    </>
  )
}

// ---------- P4b 반응 남기기 ----------

function SkipFace() {
  return (
    <span className="flex h-[72px] items-center justify-center" aria-hidden>
      <svg viewBox="0 0 40 40" width="40" height="40">
        <circle cx="20" cy="20" r="17" fill="#F3F1F6" />
        <path d="M14 13l9 7-9 7zM23 13l9 7-9 7z" fill="#9A97A8" />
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
        <b>{scene?.title}</b>
      </div>
      <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">{STUDENT_NAME}이는 어땠나요?</h2>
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
              className={`flex flex-col items-center p-3 text-center ${on ? `${EM} bg-lav-t` : CARD} ${FOCUS}`}
            >
              {reaction.face ? <Character name={reaction.face} size="md" decorative /> : <SkipFace />}
              <b className="text-[13.5px]">{reaction.label}</b>
            </button>
          )
        })}
      </div>
      {state.reaction && state.reaction !== 'skipped' ? (
        <div>
          <label htmlFor={wordsId} className="text-[12.5px] font-bold text-muted">
            아이가 한 말 한 줄 (선택)
          </label>
          <input
            id={wordsId}
            value={state.childWords}
            maxLength={100}
            onChange={(event) => patch({ childWords: event.target.value })}
            placeholder={CHILD_WORDS_PLACEHOLDER}
            className={`${INPUT} mt-1.5 min-h-11`}
          />
        </div>
      ) : null}
    </>
  )
}

// ---------- P4c 돌아보기 ----------

type DayReaction = Exclude<ReactionId, 'skipped'>

/** 지난 기록 + 오늘 남긴 반응(못 했으면 빼기). */
export function monthLog(reaction: ReactionId | null): Record<number, DayReaction> {
  const log: Record<number, DayReaction> = { ...PAST_LOG }
  if (reaction && reaction !== 'skipped') log[MONTH.today] = reaction
  return log
}

export function ReflectStep({ state, patch }: StepProps) {
  const log = monthLog(state.reaction)
  const days = Object.values(log)
  const said = days.filter((value) => value === 'said').length
  const lead = (new Date(MONTH.year, MONTH.month - 1, 1).getDay() + 6) % 7 // 월요일 시작
  const last = new Date(MONTH.year, MONTH.month, 0).getDate()
  const answerId = useId()

  return (
    <>
      <div className={`${EM} bg-lav-t px-4 py-3.5`}>
        <Label>{MONTH.label} 실천 기록</Label>
        <p className="text-[19px] font-extrabold">{days.length}번 실천했어요</p>
        <p className="text-[13px] text-muted">그중 마음을 말로 꺼낸 날 {said}번</p>
      </div>
      <div className={`${CARD} p-3`}>
        <b>{MONTH.label}</b>
        <div className="mt-2.5 grid grid-cols-7 gap-[5px]">
          {['월', '화', '수', '목', '금', '토', '일'].map((day) => (
            <span key={day} className="text-center text-[13px] text-muted">
              {day}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: last }, (_, i) => {
            const day = i + 1
            const value = log[day]
            const today = day === MONTH.today
            const name = value ? LEGEND.find((item) => item.id === value)?.label : null
            return (
              <div
                key={day}
                aria-label={`${MONTH.month}월 ${day}일${today ? ' 오늘' : ''}${name ? ` · ${name}` : ''}`}
                className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-[9px] ${value ? 'bg-lav-t' : 'bg-[#FAF9FC]'} ${
                  today ? 'outline-[1.5px] outline-ink' : ''
                }`}
              >
                <span aria-hidden className={`text-[11px] ${value ? 'font-bold' : 'text-muted'}`}>
                  {day}
                </span>
                {value ? <i aria-hidden className="block size-1.5 rounded-full" style={{ background: REACTION_DOT[value] }} /> : null}
              </div>
            )
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-muted">
          {LEGEND.map((item) => (
            <span key={item.id} className="flex items-center gap-1">
              <span aria-hidden className="size-2 rounded-full" style={{ background: REACTION_DOT[item.id] }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
      <div className={`${CARD} px-4 py-3.5`}>
        <Label>돌아볼 질문</Label>
        <label htmlFor={answerId} className="font-bold">
          {REFLECT_QUESTION}
        </label>
        <textarea
          id={answerId}
          rows={2}
          maxLength={300}
          value={state.reflect}
          onChange={(event) => patch({ reflect: event.target.value })}
          placeholder="답하고 싶은 것만 적어요"
          className={`${INPUT} mt-2`}
        />
      </div>
    </>
  )
}

// ---------- P4d 다음 정하기 ----------

export function NextStep({ state, patch, onSwap }: StepProps & { onSwap: () => void }) {
  const nextIndex = state.nextIndex ?? defaultNextIndex(state.scene)
  const questionId = useId()

  function toggle(id: string) {
    patch({ picks: state.picks.includes(id) ? state.picks.filter((item) => item !== id) : [...state.picks, id] })
  }

  return (
    <>
      <div>
        <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">이번 주를 AI가 정리했어요</h2>
        <p className="mt-0.5 text-[13px] text-muted">남긴 반응으로 만든 초안이에요. 맞는 것만 눌러 주세요.</p>
      </div>
      {NEXT_GROUPS.map((group) => (
        <div key={group.id} className={`${CARD} px-4 py-3.5`}>
          <Label as="h3">{group.label}</Label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {group.options.map((option) => {
              const on = state.picks.includes(option.id)
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(option.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13.5px] font-semibold ${on ? 'bg-ink text-white' : 'bg-soft text-ink'} ${FOCUS}`}
                >
                  {on ? <CheckIcon className="size-3.5 shrink-0" aria-hidden /> : null}
                  {option.text}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <div className={`${CARD} px-4 py-3.5`}>
        <Label as="h3">다음 주에 해 볼 실천</Label>
        <p className="mt-1 font-bold">{NEXT_PRACTICES[nextIndex].text}</p>
        <p className="mt-1 text-[13px] text-muted">
          AI 추천 ·{' '}
          <button type="button" onClick={onSwap} className={`rounded font-semibold text-ink underline-offset-2 hover:underline ${FOCUS}`}>
            바꾸기 ›
          </button>
        </p>
      </div>
      <div className="flex items-center gap-2 text-[14px]">
        <button
          type="button"
          role="checkbox"
          aria-checked={state.askTeacher}
          onClick={() => patch({ askTeacher: !state.askTeacher })}
          className={`flex min-h-10 items-center gap-2 rounded ${FOCUS}`}
        >
          <Check on={state.askTeacher} />
          선생님께 물을 질문으로 남기기
        </button>
        {!state.askTeacher ? (
          <button
            type="button"
            onClick={() => {
              patch({ askTeacher: true })
              window.setTimeout(() => document.getElementById(questionId)?.focus(), 0)
            }}
            className={`ml-auto rounded text-[13px] text-muted hover:text-ink ${FOCUS}`}
          >
            직접 적기 ›
          </button>
        ) : null}
      </div>
      {state.askTeacher ? (
        <div>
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
        </div>
      ) : null}
    </>
  )
}

// ---------- 완료 ----------

export function DoneStep({ state }: { state: S4State }) {
  const nextIndex = state.nextIndex ?? defaultNextIndex(state.scene)
  const picked = NEXT_GROUPS.flatMap((group) => group.options.filter((option) => state.picks.includes(option.id)))
  const asked = state.askTeacher && state.teacherQuestion.trim()
  return (
    <div className="flex flex-col items-center gap-3 pt-4 text-center">
      <Character name="emo-joy" size="lg" decorative />
      <h2 className="text-xl font-extrabold">이번 주 정리를 마쳤어요</h2>
      <div className={`${CARD} w-full px-4 py-3.5 text-left`}>
        <Label>다음 주에 해 볼 실천</Label>
        <p className="mt-1 font-bold">{NEXT_PRACTICES[nextIndex].text}</p>
        {picked.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {picked.map((option) => (
              <span key={option.id} className="rounded-full bg-soft px-3 py-1 text-[13px] font-semibold">
                {option.text}
              </span>
            ))}
          </div>
        ) : null}
        {asked ? <p className="mt-3 text-[13px] text-muted">선생님께 물을 질문을 남겼어요.</p> : null}
      </div>
      <div className="w-full pt-2">
        <TaskEnd current="/new/s4/parent" wide />
      </div>
    </div>
  )
}
