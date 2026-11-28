import { useState, type ReactNode } from 'react'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AreaTag, Avatar, CheckMark, FOCUS, RadioMark, Tag } from './parts.tsx'
import type { S3State } from './state.ts'
import {
  BAR_COLOR,
  CLASS_INFO,
  CLASS_RECORD,
  FAINT,
  GOALS,
  MORE_STUDENTS,
  PURPLE,
  RECORD_LOWEST,
  RECORD_NOTE,
  RECORD_SCALE_DAYS,
  STUDENTS,
  type GoalId,
  type Student,
} from './v04.ts'

type Props = {
  state: S3State
  onGoal: (goal: GoalId) => void
  onCustomGoal: (text: string) => void
  onToggleStudent: (id: string) => void
  onTypeGoal: (id: string, text: string) => void
}

/** 3-1 목표 정하기 (학급 · 개별) */
export default function GoalStep({ state, onGoal, onCustomGoal, onToggleStudent, onTypeGoal }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid items-stretch gap-[18px] lg:grid-cols-[430px_minmax(0,1fr)]">
        <RecordCard />
        <GoalPicker state={state} onGoal={onGoal} onCustomGoal={onCustomGoal} />
      </div>
      <StudentTable state={state} onToggle={onToggleStudent} onTypeGoal={onTypeGoal} />
    </div>
  )
}

function RecordCard() {
  return (
    <section aria-labelledby="s3-record" className="flex flex-col gap-3 rounded-[16px] border border-line bg-white p-5">
      <div className="flex items-center gap-2">
        <h2 id="s3-record" className="text-[16px] leading-[1.5] font-bold text-ink">
          우리 반 10월 기록
        </h2>
        <Tag>{CLASS_INFO.size}명</Tag>
      </div>
      <p className="text-[13.3px] leading-[1.5] text-muted">영역별로 기록이 남은 날 · 반 평균</p>
      <ul className="flex flex-col gap-3">
        {CLASS_RECORD.map(({ area, days }) => (
          <li key={area} className="flex items-center gap-2.5">
            <span className={`w-[104px] shrink-0 text-[14.3px] leading-[1.5] text-ink ${area === RECORD_LOWEST ? 'font-bold' : ''}`}>{AREA_NAME[area]}</span>
            <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-[5px] bg-[#f1f0f5]" aria-hidden>
              <span className={`block h-full rounded-[5px] ${BAR_COLOR[area]}`} style={{ width: `${(days / RECORD_SCALE_DAYS) * 100}%` }} />
            </span>
            <span className="w-[22px] shrink-0 text-right text-[13.8px] leading-[1.5] font-bold text-ink">
              {days}일
            </span>
          </li>
        ))}
      </ul>
      <p className="rounded-[10px] bg-lav-t px-3 py-2.5 text-[14.3px] leading-[1.5] text-ink">{RECORD_NOTE}</p>
    </section>
  )
}

function GoalPicker({ state, onGoal, onCustomGoal }: Pick<Props, 'state' | 'onGoal' | 'onCustomGoal'>) {
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState(state.customGoal ?? '')

  function submit() {
    const text = draft.trim()
    if (!text) return
    onCustomGoal(text)
    setWriting(false)
  }

  const option = (id: GoalId, title: string, note: string, tag: ReactNode, suggested: boolean) => {
    const on = state.goal === id
    return (
      <label
        key={id}
        className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
          on ? 'border-ink bg-lav-t' : 'border-transparent bg-[#faf9fc] hover:bg-soft'
        }`}
      >
        <input type="radio" name="s3-goal" className="sr-only" checked={on} onChange={() => onGoal(id)} />
        <RadioMark on={on} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className={`text-[15px] leading-[1.5] text-ink ${on ? 'font-bold' : 'font-medium'}`}>{title}</span>
            {tag}
          </span>
          <span className={`text-[13.8px] leading-[1.5] ${suggested ? PURPLE : 'text-muted'}`}>{note}</span>
        </span>
      </label>
    )
  }

  return (
    <section aria-labelledby="s3-goal" className="flex flex-col gap-2.5 rounded-[16px] border border-ink bg-white p-5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h2 id="s3-goal" className="text-[16px] leading-[1.5] font-bold text-ink">
          학급 공동 목표
        </h2>
        <span className="text-[13.8px] leading-[1.5] text-muted">반 전체가 4주 동안 함께 할 목표 하나를 골라요</span>
        <span className="ml-auto text-[13.8px] leading-[1.5] font-bold text-ink">{CLASS_INFO.periodLong}</span>
      </div>
      <div role="radiogroup" aria-labelledby="s3-goal" className="flex flex-col gap-2.5">
        {GOALS.map((goal) => option(goal.id, goal.title, goal.note, <AreaTag area={goal.area} />, goal.suggested === true))}
        {state.customGoal && !writing
          ? option('custom', state.customGoal, '선생님이 직접 쓴 목표', <Tag tone="soft">직접 씀</Tag>, false)
          : null}
      </div>
      {writing ? (
        <form
          className="flex items-center gap-2 rounded-[12px] border border-line-strong bg-white px-3.5 py-2"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <label htmlFor="s3-custom-goal" className="sr-only">
            학급 공동 목표 직접 쓰기
          </label>
          <input
            id="s3-custom-goal"
            autoFocus
            value={draft}
            maxLength={40}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setWriting(false)
            }}
            placeholder="예) 친구의 마음을 물어봐 주기"
            className="min-w-0 flex-1 bg-transparent text-[14.3px] leading-[1.5] text-ink outline-none placeholder:text-[#a6a1b3]"
          />
          <button type="button" onClick={() => setWriting(false)} className={`rounded-full px-3 py-1 text-[13.3px] font-bold text-muted hover:bg-soft ${FOCUS}`}>
            취소
          </button>
          <button
            type="submit"
            disabled={!draft.trim()}
            className={`rounded-full bg-ink px-3 py-1 text-[13.3px] font-bold text-white disabled:opacity-40 ${FOCUS}`}
          >
            넣기
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(state.customGoal ?? '')
            setWriting(true)
          }}
          className={`self-start rounded text-[14.3px] leading-[1.5] font-bold ${PURPLE} hover:underline ${FOCUS}`}
        >
          {state.customGoal ? '직접 쓴 목표 고치기' : '+ 목표 직접 쓰기'}
        </button>
      )}
    </section>
  )
}

const COLS = 'grid grid-cols-[80px_120px_minmax(0,290px)_minmax(0,270px)_minmax(0,1fr)] gap-4 px-5'

function StudentTable({ state, onToggle, onTypeGoal }: { state: S3State; onToggle: (id: string) => void; onTypeGoal: (id: string, text: string) => void }) {
  const [more, setMore] = useState(() => state.checked.some((id) => MORE_STUDENTS.some((s) => s.id === id)))
  const count = state.checked.length
  const rows = more ? [...STUDENTS, ...MORE_STUDENTS] : STUDENTS

  return (
    <section aria-labelledby="s3-students" className="overflow-hidden rounded-[16px] border border-line bg-white">
      <div className="flex flex-wrap items-center gap-2.5 px-5 py-4">
        <h2 id="s3-students" className="text-[16px] leading-[1.5] font-bold text-ink">
          개별 목표가 필요한 학생
        </h2>
        <Tag tone="ink">개별 목표 {count}명</Tag>
        <Tag>학급 목표로 함께 {CLASS_INFO.size - count}명</Tag>
        <span className={`ml-auto text-[13.8px] leading-[1.5] ${PURPLE}`}>✦ 기록과 상담을 보고 먼저 표시 · 체크는 선생님이</span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[1000px]">
          <div className={`${COLS} border-t border-[#ece9f2] bg-[#f6f5f9] py-2.5 text-[13.3px] leading-[1.5] font-bold text-muted`} role="presentation">
            <span>개별 목표</span>
            <span>학생</span>
            <span>10월에 보인 모습</span>
            <span>10월 상담에서 정한 일</span>
            <span>개별 목표</span>
          </div>
          <ul>
            {rows.map((s) => (
              <StudentRow key={s.id} student={s} on={state.checked.includes(s.id)} typed={state.typedGoals[s.id] ?? ''} onToggle={onToggle} onTypeGoal={onTypeGoal} />
            ))}
          </ul>
          <div className="border-t border-[#ece9f2] px-5 py-3">
            <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} className={`rounded text-[14.3px] leading-[1.5] font-bold ${PURPLE} hover:underline ${FOCUS}`}>
              {more ? '접기' : `+ ${MORE_STUDENTS.length}명 더 보기`}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function StudentRow({
  student,
  on,
  typed,
  onToggle,
  onTypeGoal,
}: {
  student: Student
  on: boolean
  typed: string
  onToggle: (id: string) => void
  onTypeGoal: (id: string, text: string) => void
}) {
  return (
    <li className={`${COLS} items-center border-t border-[#ece9f2] py-3 ${on ? 'bg-[#fdfcff]' : 'bg-white'}`}>
      <label className="flex h-5 cursor-pointer items-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
        <input type="checkbox" className="sr-only" checked={on} onChange={() => onToggle(student.id)} aria-label={`${student.name} 개별 목표`} />
        <CheckMark on={on} />
      </label>
      <span className="flex h-[30px] items-center gap-2">
        <Avatar on={on} size={26} />
        <span className="text-[14.5px] leading-[1.5] font-bold text-ink">{student.name}</span>
      </span>
      <span className="text-[14.3px] leading-[1.5] text-ink">{student.seen}</span>
      <span className={`text-[14.3px] leading-[1.5] ${student.consult ? 'text-muted' : FAINT}`}>{student.consult ?? '—'}</span>
      <span className="min-w-0">
        {!on ? (
          <span className={`text-[14.3px] leading-[1.5] ${FAINT}`}>학급 목표로 함께</span>
        ) : student.goal ? (
          <span className="step-in inline-flex max-w-[274px] flex-col items-start gap-1 rounded-[10px] bg-lav-t px-3 py-[7px]">
            <span className="text-[13.5px] leading-[1.5] font-bold text-ink">{student.goal.text}</span>
            <AreaTag area={student.goal.area} />
          </span>
        ) : (
          <span className="step-in flex max-w-[274px] rounded-[10px] bg-lav-t px-3 py-[7px]">
            <label htmlFor={`s3-goal-${student.id}`} className="sr-only">
              {student.name} 개별 목표 쓰기
            </label>
            <input
              id={`s3-goal-${student.id}`}
              value={typed}
              maxLength={40}
              autoFocus
              onChange={(event) => onTypeGoal(student.id, event.target.value)}
              placeholder="개별 목표를 써 주세요"
              className="min-w-0 flex-1 bg-transparent text-[13.5px] leading-[1.5] font-bold text-ink outline-none placeholder:font-normal placeholder:text-[#a6a1b3]"
            />
          </span>
        )}
      </span>
    </li>
  )
}
