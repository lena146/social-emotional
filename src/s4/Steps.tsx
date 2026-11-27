import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { STUDENT } from '../data/mock.ts'
import {
  CHILD_REACTION,
  LOOK_QUESTIONS,
  NEXT_FIELDS,
  PRACTICE_CARDS,
  REACTION_FIELDS,
  REFLECT_QUESTIONS,
  SUPPORT_DIRECTION,
  teacherQuestionDraft,
  type NextFieldId,
  type PracticeCard,
} from '../data/mockS4.ts'
import { recordFirstWordEdit, recordLookOpen } from '../lib/logS4.ts'
import type { S4State } from './state.ts'
import { FOCUS, Fold, TextBox, revealLater } from './ui.tsx'

type Patch = (change: Partial<S4State>) => void

const H1 = 'text-xl font-bold leading-snug text-ink'
const SUB = 'text-sm text-muted'

// ---------- 1. 실천 하나 고르기 (4-2) ----------

export function ChooseStep({ state, patch }: { state: S4State; patch: Patch }) {
  return (
    <>
      <p className={SUB}>{SUPPORT_DIRECTION.from}</p>
      <p className="mt-1 rounded-[18px] bg-point px-4 py-3 text-base font-bold leading-7 text-point-ink">
        {SUPPORT_DIRECTION.text}
      </p>
      <h1 className={`mt-8 ${H1}`}>오늘 집에서 해 볼 실천을 하나 골라 주세요</h1>
      <div role="radiogroup" aria-label="실천 방향" className="mt-4 space-y-3">
        {PRACTICE_CARDS.map((card) => {
          const selected = state.cardId === card.id
          return (
            <button
              key={card.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => patch({ cardId: card.id })}
              className={`block w-full rounded-[18px] border-2 bg-card px-4 py-4 text-left ${
                selected ? 'border-action' : 'border-transparent'
              } ${FOCUS}`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className={SUB}>{card.kind}</span>
                {selected ? <Check className="h-5 w-5 shrink-0 text-action" aria-hidden /> : null}
              </span>
              <span className="mt-1 block text-base font-bold text-ink">{card.scene}</span>
              <span className="mt-1 block text-base leading-7 text-ink">{card.direction}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function ChosenCard({ card }: { card: PracticeCard | undefined }) {
  if (!card) return null
  return (
    <div className="rounded-[18px] bg-card px-4 py-3">
      <p className={SUB}>고른 실천 · {card.scene}</p>
      <p className="mt-1 text-base leading-7 text-ink">{card.direction}</p>
    </div>
  )
}

// ---------- 2. 첫마디 쓰기 (4-2 이어서) ----------

export function FirstWordStep({ state, patch, card }: { state: S4State; patch: Patch; card: PracticeCard | undefined }) {
  const atFocus = useRef(state.firstWord)
  return (
    <>
      <ChosenCard card={card} />
      <h1 className={`mt-8 ${H1}`}>{STUDENT.name}이에게 건넬 첫마디를 내 말로 적어 주세요</h1>
      <div className="mt-4">
        <TextBox
          label="첫마디"
          hideLabel
          rows={4}
          value={state.firstWord}
          onChange={(firstWord) => patch({ firstWord })}
          onFocus={() => {
            atFocus.current = state.firstWord
          }}
          onBlur={() => {
            const before = atFocus.current.trim()
            const after = state.firstWord.trim()
            if (before && before !== after) recordFirstWordEdit(state.lookSeen)
            atFocus.current = state.firstWord
          }}
        />
      </div>
      <div className="mt-6">
        <Fold
          title="살펴볼 질문 보기"
          onOpen={() => {
            recordLookOpen()
            if (!state.lookSeen) patch({ lookSeen: true })
          }}
        >
          <div className="space-y-4">
            {LOOK_QUESTIONS.map((question) => (
              <TextBox
                key={question.id}
                label={question.text}
                rows={2}
                placeholder="적지 않아도 됩니다"
                value={state.lookAnswers[question.id] ?? ''}
                onChange={(value) => patch({ lookAnswers: { ...state.lookAnswers, [question.id]: value } })}
              />
            ))}
          </div>
        </Fold>
      </div>
    </>
  )
}

// ---------- 3. 실천 후 반응 남기기 (4-3) ----------

export function ReactionStep({ state, patch }: { state: S4State; patch: Patch }) {
  return (
    <>
      <h1 className={H1}>실천 후 {STUDENT.name}이의 반응을 남겨 주세요</h1>
      <p className={`mt-2 ${SUB}`}>{CHILD_REACTION.guide}</p>
      <ul className="mt-4 space-y-2 rounded-[18px] bg-card px-4 py-4">
        {CHILD_REACTION.moments.map((moment) => (
          <li key={moment} className="text-base leading-7 text-ink">
            {moment}
          </li>
        ))}
      </ul>
      <div className="mt-8 space-y-5">
        <TextBox
          label={REACTION_FIELDS.seen.label}
          placeholder={REACTION_FIELDS.seen.placeholder}
          value={state.seen}
          onChange={(seen) => patch({ seen })}
        />
        <TextBox
          label={REACTION_FIELDS.thought.label}
          placeholder={REACTION_FIELDS.thought.placeholder}
          value={state.thought}
          onChange={(thought) => patch({ thought })}
        />
      </div>
    </>
  )
}

// ---------- 4. 돌아보기 (4-3 이어서) ----------

function Column({ title, rows }: { title: string; rows: { label: string; text: string }[] }) {
  return (
    <section className="min-w-0 rounded-[18px] bg-card px-3 py-3">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      <dl className="mt-2 space-y-3">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className={SUB}>{row.label}</dt>
            <dd className="mt-0.5 text-base leading-7 whitespace-pre-wrap text-ink">{row.text.trim() || '—'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function ReflectStep({ state, patch, card }: { state: S4State; patch: Patch; card: PracticeCard | undefined }) {
  return (
    <>
      <h1 className={H1}>계획과 실제를 나란히 보며 돌아봐요</h1>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Column
          title="계획"
          rows={[
            { label: '고른 실천', text: card?.scene ?? '' },
            { label: '첫마디', text: state.firstWord },
          ]}
        />
        <Column
          title="실제"
          rows={[
            { label: '본 것', text: state.seen },
            { label: '내 생각', text: state.thought },
          ]}
        />
      </div>
      <h2 className="mt-8 text-base font-bold text-ink">돌아볼 질문</h2>
      <p className={`mt-1 ${SUB}`}>답하고 싶은 것만 적어 주세요.</p>
      <div className="mt-4 space-y-5">
        {REFLECT_QUESTIONS.map((question) => (
          <TextBox
            key={question.id}
            label={question.text}
            rows={2}
            value={state.reflectAnswers[question.id] ?? ''}
            onChange={(value) => patch({ reflectAnswers: { ...state.reflectAnswers, [question.id]: value } })}
          />
        ))}
      </div>
    </>
  )
}

// ---------- 5. 다음 정하기 (4-4) ----------

export function NextStep({ state, patch, card }: { state: S4State; patch: Patch; card: PracticeCard | undefined }) {
  const question = state.teacherQuestion ?? teacherQuestionDraft(card)
  const askBox = useRef<HTMLDivElement>(null)
  return (
    <>
      <h1 className={H1}>다음에 어떻게 할지 정리해 주세요</h1>
      <div className="mt-6 space-y-5">
        {NEXT_FIELDS.map((field) => (
          <TextBox
            key={field.id}
            label={field.id === 'next' ? `${field.label} (꼭 적어 주세요)` : field.label}
            rows={field.id === 'next' ? 3 : 2}
            value={state.next[field.id]}
            onChange={(value) => patch({ next: { ...state.next, [field.id as NextFieldId]: value } })}
          />
        ))}
      </div>
      <div ref={askBox} className="mt-8 rounded-[18px] bg-card px-4 py-4">
        <label className="flex cursor-pointer items-center gap-3 text-base font-bold text-ink">
          <input
            type="checkbox"
            checked={state.askTeacher}
            onChange={(event) => {
              patch({ askTeacher: event.target.checked })
              if (event.target.checked) revealLater(askBox.current)
            }}
            className={`h-5 w-5 shrink-0 accent-action ${FOCUS}`}
          />
          선생님께 물을 질문으로 남기기
        </label>
        <div className={`reveal ${state.askTeacher ? 'open' : ''}`}>
          <div className="reveal-inner" inert={!state.askTeacher}>
            <div className="pt-4">
              <TextBox
                label="AI가 쓴 초안입니다. 내 말로 고쳐 주세요."
                rows={6}
                value={question}
                onChange={(teacherQuestion) => patch({ teacherQuestion })}
              />
              {state.teacherQuestion !== null && state.teacherQuestion !== teacherQuestionDraft(card) ? (
                <button
                  type="button"
                  onClick={() => patch({ teacherQuestion: null })}
                  className={`mt-2 rounded-full text-sm font-semibold text-muted underline ${FOCUS}`}
                >
                  초안으로 되돌리기
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- 완료 ----------

export function DoneStep({ state, card }: { state: S4State; card: PracticeCard | undefined }) {
  const question = state.teacherQuestion ?? teacherQuestionDraft(card)
  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-point text-point-ink">
        <Check className="h-7 w-7" aria-hidden />
      </div>
      <h1 className={`mt-5 text-center ${H1}`}>정리를 마쳤습니다</h1>
      <section className="mt-8 rounded-[18px] bg-card px-4 py-4">
        <h2 className={SUB}>다음에 해 볼 말·행동</h2>
        <p className="mt-1 text-base leading-7 whitespace-pre-wrap text-ink">{state.next.next.trim()}</p>
      </section>
      {state.teacherSaved ? (
        <section className="mt-3 rounded-[18px] bg-card px-4 py-4">
          <h2 className={SUB}>선생님께 물을 질문으로 남겼습니다</h2>
          <p className="mt-1 text-base leading-7 whitespace-pre-wrap text-ink">{question.trim()}</p>
        </section>
      ) : null}
      <div className="mt-auto flex justify-center pt-10">
        <Link to="/" className={`text-base font-medium text-accent underline ${FOCUS}`}>
          진행 화면으로 돌아가기
        </Link>
      </div>
    </div>
  )
}
