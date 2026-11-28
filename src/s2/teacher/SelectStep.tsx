// 2-1 상담할 학생 고르기: 반 학생 카드(상담 상태·10월 기록 막대) + 오른쪽 「상담에 모일 자료」.
import type { ReactNode } from 'react'
import { AREAS, CLASS_STUDENTS, CLASS_TOTAL, GATHER, GATHER_TAG_LABEL, STATUS_LABEL, type ClassStudent } from './v04.ts'
import { AREA_DOT, PANEL, Tag } from './ui.tsx'

export type StudentFilter = 'all' | 'planned' | 'parentAsk' | 'done' | 'unscheduled'
/** default = 피그마 순서(상담 준비가 필요한 학생 먼저) */
export type StudentSort = 'default' | 'name' | 'when'

const FILTERS: { id: StudentFilter; label: string; count: number }[] = [
  { id: 'all', label: '전체', count: CLASS_TOTAL.all },
  { id: 'planned', label: '상담 예정', count: CLASS_TOTAL.planned },
  { id: 'parentAsk', label: '학부모 요청', count: CLASS_TOTAL.parentAsk },
  { id: 'done', label: '상담 완료', count: CLASS_TOTAL.done },
  { id: 'unscheduled', label: '일정 잡기 전', count: CLASS_TOTAL.unscheduled },
]

type Props = {
  selected: string
  onSelect: (id: string) => void
  filter: StudentFilter
  onFilter: (filter: StudentFilter) => void
  sort: StudentSort
  onSort: (sort: StudentSort) => void
  action: ReactNode
}

function match(student: ClassStudent, filter: StudentFilter) {
  if (filter === 'all') return true
  if (filter === 'parentAsk') return Boolean(student.parentAsk)
  return student.status === filter
}

export default function SelectStep({ selected, onSelect, filter, onFilter, sort, onSort, action }: Props) {
  const list = CLASS_STUDENTS.filter((s) => match(s, filter))
  if (sort !== 'default') list.sort((a, b) => (sort === 'when' ? a.order - b.order : a.name.localeCompare(b.name, 'ko')))
  const picked = CLASS_STUDENTS.find((s) => s.id === selected)
  const demo = picked?.id === 'haram'

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="상담 상태로 보기">
          {FILTERS.map((f) => {
            const on = f.id === filter
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onFilter(f.id)}
                className={`rounded-full px-3.5 py-[7px] text-[14.3px] leading-5 font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  on ? 'bg-ink text-white' : 'bg-soft text-ink hover:bg-line'
                }`}
              >
                {f.label} {f.count}
              </button>
            )
          })}
        </div>
        <div className="text-[13.8px] text-muted">
          {(['name', 'when'] as const).map((s, i) => (
            <span key={s}>
              {i > 0 ? ' · ' : ''}
              <button
                type="button"
                aria-pressed={sort === s}
                onClick={() => onSort(sort === s ? 'default' : s)}
                className={`rounded hover:text-ink focus-visible:outline-2 focus-visible:outline-accent ${sort === s ? 'font-bold text-ink' : ''}`}
              >
                {s === 'name' ? '가나다순' : '상담 일시순'}
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((student) => {
              const on = student.id === selected
              return (
                <button
                  key={student.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onSelect(student.id)}
                  className={`flex min-h-[148px] flex-col rounded-card px-4 pt-4 pb-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    on ? 'border-2 border-ink bg-lav-t shadow-pick' : 'border border-line bg-white hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden className={`size-9 shrink-0 rounded-full ${on ? 'bg-peach' : 'bg-soft'}`} />
                    <div className="min-w-0">
                      <div className="text-[16px] leading-6 font-bold text-ink">{student.name}</div>
                      <div className="text-[13.3px] leading-5 text-muted">{student.when}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 text-[11px] leading-4 text-muted">10월 기록이 남은 날 · 영역별</div>
                  <div className="mt-2 flex items-center gap-1" aria-hidden>
                    {AREAS.map((area, i) => (
                      <span key={area} className={`h-2 rounded-full ${AREA_DOT[area]}`} style={{ width: `${student.bars[i]}px` }} />
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <Tag tone={student.status}>{STATUS_LABEL[student.status]}</Tag>
                    {student.parentAsk ? <Tag tone="parent">학부모 요청</Tag> : null}
                  </div>
                </button>
              )
            })}
          </div>
          {list.length === 0 ? <p className="py-6 text-[13.8px] text-muted">이 상태의 학생이 화면에 없어요.</p> : null}
          <p className="mt-3 text-[13.8px] text-muted">… 나머지 {CLASS_TOTAL.hidden}명 · 스크롤해서 보기</p>
        </div>

        <aside className={`${PANEL} p-5`} aria-live="polite">
          <h2 className="text-[16px] leading-6 font-bold text-ink">{picked?.name ?? '학생'} · 상담에 모일 자료</h2>
          {demo ? (
            <>
              <p className="mt-2 text-[13.8px] leading-[1.6] text-muted">
                하람이를 누르면 아래 자료가 한곳에 모여요. AI가 이 자료로 상담일지 초안(주제 · 확인할 것 · 함께 정할 것)을 만들어요.
              </p>
              <ul className="mt-3 flex flex-col gap-2.5">
                {GATHER.map((item) => (
                  <li key={item.title} className="flex items-center gap-3 rounded-[14px] bg-[#FAF9FC] px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] leading-5 font-bold text-ink">{item.title}</div>
                      <div className="mt-0.5 text-[11.5px] leading-4 text-muted">{item.sub}</div>
                    </div>
                    <Tag tone={item.tag}>{GATHER_TAG_LABEL[item.tag]}</Tag>
                  </li>
                ))}
              </ul>
              <div className="mt-3">{action}</div>
            </>
          ) : (
            <p className="mt-2 text-[13.8px] leading-[1.6] text-muted">
              이 시연에서는 하람이 상담만 준비할 수 있어요. 하람 카드를 눌러 주세요.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
