import { useEffect, useRef, useState } from 'react'
import type { AreaId } from '../data/mock.ts'
import { Dots } from '../ui/Loading.tsx'
import { AreaTag, Avatar, CheckMark, FOCUS, MaterialDrawer, Tag } from './parts.tsx'
import { adjustsOf, type S3State } from './state.ts'
import { DAILY_NOTE, GREEN, PURPLE, STUDENT_BY_ID, type ClassActivity } from './v04.ts'

type Props = {
  state: S3State
  goalTitle: string
  goalArea: AreaId | null
  libraryPending: boolean
  suggestPending: boolean
  /** 마지막 「다시 제안받기」 결과 한 줄 */
  suggestNote: string | null
  onPick: (id: string) => void
  onAdjust: (studentId: string, adjustId: string) => void
  onLibrary: () => void
  onResuggest: (text: string) => void
  onMaterial: () => void
}

type Tab = 'class' | 'student'

const TABS: { id: Tab; label: string }[] = [
  { id: 'class', label: '학급 공동 목표' },
  { id: 'student', label: '개별 학생 계획' },
]

/** 3-2 활동 고르기: 맨 위 진한 토글로 「학급 공동 목표」(반 전체 활동) / 「개별 학생 계획」(학생별 조정)을 나눠 봅니다. */
export default function ActivityStep(props: Props) {
  const { state } = props
  const [tab, setTab] = useState<Tab>('class')
  return (
    <div className="flex flex-col gap-[18px]">
      <div role="tablist" aria-label="활동 고르기 보기" className="inline-flex self-start rounded-full bg-soft p-1">
        {TABS.map((t) => {
          const on = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`s3-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`s3-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[15px] leading-5 font-bold whitespace-nowrap transition-colors ${FOCUS} ${
                on ? 'bg-ink text-white shadow-sm' : 'text-ink hover:bg-line/60'
              }`}
            >
              {t.label}
              <span className={`text-[13.3px] font-semibold ${on ? 'text-white/70' : 'text-muted'}`}>
                {t.id === 'class' ? `${state.list.filter((a) => state.picked.includes(a.id)).length}개` : `${state.checked.length}명`}
              </span>
            </button>
          )
        })}
      </div>

      {tab === 'class' ? (
        <div role="tabpanel" id="s3-panel-class" aria-labelledby="s3-tab-class">
          <ClassActivities {...props} />
        </div>
      ) : (
        <section role="tabpanel" id="s3-panel-student" aria-labelledby="s3-tab-student" className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 id="s3-adjust" className="text-[18px] leading-[1.5] font-bold text-ink">
              개별 학생 · 학급 활동 안에서 조정
            </h2>
            <p className="text-[14px] leading-[1.5] text-muted">따로 시간을 더 쓰지 않고, 고른 학급 활동 안에서 한 가지씩 조정해요.</p>
          </div>
          {state.checked.length === 0 ? (
            <p className="rounded-[16px] border border-dashed border-line-strong px-4 py-5 text-[14px] leading-[1.5] text-muted">
              개별 목표를 둔 학생이 없어요. 「1. 목표 정하기」에서 학생을 체크하면 여기에 나와요.
            </p>
          ) : (
            <div className="grid items-start gap-3 md:grid-cols-2">
              {state.checked.map((id) => (
                <StudentCard key={id} id={id} state={state} onAdjust={props.onAdjust} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function ClassActivities({ state, goalTitle, goalArea, libraryPending, suggestPending, suggestNote, onPick, onLibrary, onResuggest, onMaterial }: Props) {
  const [draft, setDraft] = useState('')
  const [drawer, setDrawer] = useState<ClassActivity | null>(null)
  const listEnd = useRef<HTMLDivElement>(null)
  const pickedCount = state.list.filter((a) => state.picked.includes(a.id)).length

  // 새 제안·자료실 활동이 붙으면 그 자리가 보이게 내립니다.
  const lastFresh = state.fresh[state.fresh.length - 1]
  useEffect(() => {
    if (lastFresh) {
      listEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [lastFresh])

  function send() {
    if (suggestPending) return
    onResuggest(draft.trim())
    setDraft('')
  }

  return (
    <section aria-labelledby="s3-class" className="flex min-w-0 flex-col gap-3 rounded-[16px] border border-ink bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone="ink">학급 공동 목표</Tag>
        <Tag size={12.5}>반 전체 · 4주</Tag>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[20px] leading-[1.5] font-black text-ink">{goalTitle}</p>
        {goalArea ? <AreaTag area={goalArea} size={12.5} /> : null}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 pt-1.5">
        <h2 id="s3-class" className="text-[18px] leading-[1.5] font-bold text-ink">
          반 전체 활동 고르기
        </h2>
        <span className="text-[14px] leading-[1.5] text-muted">
          고른 활동 {pickedCount} · {DAILY_NOTE}
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {state.list.map((activity) => {
          const on = state.picked.includes(activity.id)
          const fresh = state.fresh.includes(activity.id)
          return (
            <li key={activity.id} className={`step-in flex gap-3 rounded-[12px] px-3.5 py-3 ${on ? 'bg-lav-t' : 'bg-[#faf9fc]'} ${fresh ? 'ring-1 ring-[#cdbdfb]' : ''}`}>
              <label className="mt-[3px] flex h-[18px] cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
                <input type="checkbox" className="sr-only" checked={on} onChange={() => onPick(activity.id)} aria-label={activity.title} />
                <CheckMark on={on} />
              </label>
              <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => onPick(activity.id)} className={`text-left text-[15.5px] leading-[1.5] font-bold text-ink ${FOCUS}`} tabIndex={-1}>
                    {activity.title}
                  </button>
                  <Tag tone="white" size={12.5}>
                    {activity.chip}
                  </Tag>
                  {fresh ? <Tag tone="lav" size={12.5}>✦ 새 제안</Tag> : null}
                </div>
                <p className={`text-[14px] leading-[1.5] ${on ? PURPLE : 'text-muted'}`}>✦ 까닭 · {activity.why}</p>
                {activity.material ? (
                  <button
                    type="button"
                    onClick={() => {
                      onMaterial()
                      setDrawer(activity)
                    }}
                    className={`self-start rounded text-left text-[14px] leading-[1.5] font-medium text-muted hover:text-ink hover:underline ${FOCUS}`}
                  >
                    자료 · {activity.material.name} (학급 자료실) ›
                  </button>
                ) : null}
              </div>
            </li>
          )
        })}
        {suggestPending ? (
          <li role="status" className="step-in flex items-center gap-2.5 rounded-[12px] bg-lav-t px-3.5 py-3 text-[14px] leading-[1.5] font-medium text-[#4b3fb0]">
            <Dots />
            요청에 맞는 활동을 다시 고르는 중…
          </li>
        ) : null}
      </ul>
      <div ref={listEnd} />

      {state.libraryFound ? (
        <p className="text-[14px] leading-[1.5] text-muted">학급 자료실에서 찾은 활동을 목록에 더했어요.</p>
      ) : (
        <button type="button" onClick={onLibrary} disabled={libraryPending} className={`self-start rounded text-[14px] leading-[1.5] font-bold ${PURPLE} hover:underline disabled:no-underline ${FOCUS}`}>
          {libraryPending ? (
            <span className="inline-flex items-center gap-2" role="status">
              <Dots />
              학급 자료실에서 찾는 중…
            </span>
          ) : (
            '+ 학급 자료실에서 더 찾기'
          )}
        </button>
      )}

      <form
        className="flex items-center gap-2 rounded-[12px] border border-line-strong bg-white px-3.5 py-2.5 focus-within:border-ink"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <span className="inline-flex shrink-0 items-center rounded-full bg-lav-t px-[9px] py-[3px] text-[12.5px] leading-[1.5] font-bold whitespace-nowrap text-[#4b3fb0]">✦ 다시 제안받기</span>
        <label htmlFor="s3-resuggest" className="sr-only">
          다시 제안받을 내용
        </label>
        <input
          id="s3-resuggest"
          value={draft}
          maxLength={120}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="예) 우리 반은 아침이 바빠. 종례에 할 수 있는 걸로 바꿔 줘"
          className="min-w-0 flex-1 bg-transparent text-[14px] leading-[1.5] text-ink outline-none placeholder:text-[#a6a1b3]"
        />
        <button
          type="submit"
          disabled={suggestPending}
          className={`inline-flex shrink-0 items-center rounded-full bg-ink px-[9px] py-[3px] text-[11.5px] leading-[1.5] font-bold whitespace-nowrap text-white disabled:opacity-60 ${FOCUS}`}
        >
          {suggestPending ? <Dots /> : '보내기'}
        </button>
      </form>
      {suggestNote ? (
        <p role="status" className={`-mt-1 text-[14px] leading-[1.5] ${PURPLE}`}>
          {suggestNote}
        </p>
      ) : null}

      {drawer ? <MaterialDrawer activity={drawer} onClose={() => setDrawer(null)} /> : null}
    </section>
  )
}

function StudentCard({ id, state, onAdjust }: { id: string; state: S3State; onAdjust: Props['onAdjust'] }) {
  const student = STUDENT_BY_ID.get(id)
  if (!student) return null
  const picks = state.adjustPicks[id] ?? []
  const goalText = student.goal?.text ?? (state.typedGoals[id]?.trim() || null)
  return (
    <article className="step-in flex flex-col gap-2 rounded-[16px] border border-line bg-white p-4" aria-label={`${student.name} 개별 조정`}>
      <div className="flex items-center gap-2">
        <Avatar on size={28} />
        <h3 className="text-[16px] leading-[1.5] font-bold text-ink">{student.name}</h3>
        <span className="flex-1" />
        {student.goal ? <AreaTag area={student.goal.area} size={12.5} /> : null}
      </div>
      <p className={`text-[15px] leading-[1.5] font-bold ${goalText ? 'text-ink' : 'text-muted'}`}>
        개별 목표 · {goalText ?? '아직 쓰지 않았어요 (1. 목표 정하기에서 써요)'}
      </p>
      <ul className="flex flex-col gap-2">
        {adjustsOf(id).map((adjust) => {
          const on = picks.includes(adjust.id)
          return (
            <li key={adjust.id}>
              <label
                className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                  on ? 'bg-lav-t' : 'bg-[#faf9fc] hover:bg-soft'
                }`}
              >
                <input type="checkbox" className="sr-only" checked={on} onChange={() => onAdjust(id, adjust.id)} />
                <CheckMark on={on} />
                <span className={`min-w-0 flex-1 text-[14px] leading-[1.5] ${on ? 'font-medium text-ink' : 'text-muted'}`}>{adjust.text}</span>
                <span className="shrink-0 text-[12.5px] leading-[1.5] whitespace-nowrap text-muted">{adjust.when}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <p className={`border-t border-[#ece9f2] pt-2.5 pb-[7px] text-[14px] leading-[1.5] font-medium ${student.home ? GREEN : 'text-muted'}`}>
        가정과 이어 가기 · {student.home ? `${student.home.date} · ${student.home.text}` : '10월 상담에서 정한 일이 없어요'}
      </p>
    </article>
  )
}
