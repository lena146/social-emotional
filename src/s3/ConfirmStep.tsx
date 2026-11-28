import type { ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { Character, type CharacterName } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AreaTag, EditableText, Tag } from './parts.tsx'
import { adjustsOf, type S3State } from './state.ts'
import { ALL_STUDENTS, CLASS_INFO, CONFIRM_NOTE, DAILY_NOTE, DONE_NOTE, GREEN, PURPLE, STUDENT_BY_ID, reviewLines } from './v04.ts'

type Props = {
  state: S3State
  goalTitle: string
  goalArea: AreaId | null
  goalReason: string
  onEdit: (key: string, text: string) => void
  /** 대시보드 맨 아래 「계획 확정하기」 버튼 (아래 진한 줄과 같은 버튼) */
  confirmAction?: ReactNode
}

/** 학생 얼굴 대신 쓰는 이음 캐릭터 (학생 순서대로 돌려 씁니다). */
const CAST: CharacterName[] = ['cast-kongi', 'cast-malang', 'cast-tori', 'cast-popo', 'cast-nuri', 'cast-mongi']
const CAST_BY_ID = new Map(ALL_STUDENTS.map((s, i) => [s.id, CAST[i % CAST.length]]))

function Panel({ title, end, children }: { title: string; end?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5 rounded-[16px] border border-line bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[17px] leading-[1.5] font-extrabold text-ink">{title}</h3>
        {end ? <span className="text-[14px] leading-[1.5] text-muted">{end}</span> : null}
      </div>
      {children}
    </section>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone: string }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded-[16px] px-5 py-4 ${tone}`}>
      <span className="text-[13.8px] leading-[1.5] font-bold text-muted">{label}</span>
      <div className="min-w-0 text-[28px] leading-[1.25] font-black tracking-[-0.02em] text-ink">{value}</div>
      {sub ? <div className="text-[13.8px] leading-[1.5] text-muted">{sub}</div> : null}
    </div>
  )
}

/** 3-3 계획 확정: 한눈에 보는 계획 대시보드. 문장을 누르면 그 자리에서 고칩니다. */
export default function ConfirmStep({ state, goalTitle, goalArea, goalReason, onEdit, confirmAction }: Props) {
  const done = state.done
  const text = (key: string, fallback: string) => state.edits[key] ?? fallback
  const picked = state.list.filter((a) => state.picked.includes(a.id))
  const materials = Array.from(new Set(picked.flatMap((a) => (a.material ? [a.material.name] : []))))
  const students = state.checked.map((id) => STUDENT_BY_ID.get(id)).filter((s) => s !== undefined)
  const rest = CLASS_INFO.size - students.length
  const lines = reviewLines(goalArea ? AREA_NAME[goalArea] : null, students.length)
  const perWeek = CLASS_INFO.weeks.map((_, i) => picked.filter((a) => a.weeks[i]).length)
  const maxWeek = Math.max(1, ...perWeek)

  const edit = (key: string, value: string, label: string, className: string) => (
    <EditableText value={text(key, value)} onSave={(next) => onEdit(key, next)} label={label} className={className} readOnly={done} />
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="-mt-1 flex flex-wrap items-center gap-2">
        <Tag size={12.5}>
          {CLASS_INFO.classLabel} · {CLASS_INFO.size}명
        </Tag>
        <Tag size={12.5}>담임교사</Tag>
        {done ? (
          <Tag tone="relation" size={12.5}>
            확정
          </Tag>
        ) : (
          <Tag tone="hl" size={12.5}>
            확정 전
          </Tag>
        )}
      </div>

      {/* 요약 숫자 */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,1fr))]">
        <div className="flex min-w-0 flex-col gap-1.5 rounded-[16px] bg-ink px-5 py-4 text-white">
          <span className="text-[13.8px] leading-[1.5] font-bold text-white/70">학급 목표 · 반 전체</span>
          <p className="text-[20px] leading-[1.4] font-black">{goalTitle}</p>
          {goalArea ? (
            <span className="mt-auto pt-1">
              <AreaTag area={goalArea} size={12.5} />
            </span>
          ) : null}
        </div>
        <Stat label="기간" value="4주" sub={CLASS_INFO.period} tone="bg-lav-t" />
        <Stat label="반 전체 활동" value={`${picked.length}개`} sub={`${DAILY_NOTE} · 매주`} tone="bg-butter-t" />
        <Stat label="개별 목표 학생" value={`${students.length}명`} sub={`${CLASS_INFO.size}명 중 · 나머지는 학급 활동으로`} tone="bg-peach-t" />
      </div>

      {/* 4주 흐름 */}
      <Panel title="4주 흐름" end="주마다 하는 반 전체 활동 수">
        <ol className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {CLASS_INFO.weeks.map((week, i) => (
            <li key={week} className="flex min-w-0 flex-col gap-2 rounded-[12px] bg-[#faf9fc] px-3.5 py-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14.3px] leading-[1.5] font-bold text-ink">{week}</span>
                <span className="text-[13.3px] leading-[1.5] whitespace-nowrap text-muted">활동 {perWeek[i]}개</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#ece9f3]" aria-hidden>
                <div className="h-full rounded-full bg-[#a99ceb]" style={{ width: `${(perWeek[i] / maxWeek) * 100}%` }} />
              </div>
              <span className={`text-[13.3px] leading-[1.5] font-bold ${i === 1 || i === 3 ? PURPLE : 'text-muted'}`}>
                {i === 0 ? '시작 · 활동 익히기' : i === 1 ? '✦ 2주 뒤 중간 점검 (10/16)' : i === 2 ? '조정한 대로 이어 가기' : '✦ 10월 리포트 초안 (10/30)'}
              </span>
            </li>
          ))}
        </ol>
      </Panel>

      {/* 반 전체 활동 */}
      <Panel title="반 전체 활동" end={materials.length > 0 ? `자료 · ${materials.join(', ')} (학급 자료실)` : DAILY_NOTE}>
        <p className="text-[14px] leading-[1.55] text-ink">
          <span className="font-bold text-muted">정한 까닭 · </span>
          {edit('reason', goalReason, '정한 까닭', 'text-[14px] leading-[1.55] text-ink')}
        </p>
        {picked.length === 0 ? (
          <p className="rounded-[12px] border border-dashed border-line-strong px-4 py-4 text-[14px] text-muted">
            고른 활동이 없어요. 「2. 활동 고르기」에서 골라 주세요.
          </p>
        ) : (
          <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {picked.map((activity) => (
              <li key={activity.id} className="flex min-w-0 flex-col gap-2 rounded-[12px] bg-lav-t px-4 py-3">
                <span className="text-[15px] leading-[1.45] font-bold text-ink">{activity.title}</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag tone="white" size={12.5}>
                    {activity.chip}
                  </Tag>
                  {activity.weeks.map((on, i) => (
                    <span
                      key={i}
                      aria-label={`${i + 1}주 ${on ? '함' : '안 함'}`}
                      className={`inline-flex items-center rounded-full px-2 py-[2px] text-[12.5px] leading-[1.5] font-bold ${
                        on ? 'bg-[#a99ceb] text-white' : 'bg-white/70 text-[#b9b3c8]'
                      }`}
                    >
                      {i + 1}주
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* 개별 학생 계획 */}
      <Panel title={`개별 학생 계획 · ${students.length}명`} end={students.length > 0 ? `나머지 ${rest}명은 학급 공동 목표 활동으로 함께해요` : undefined}>
        {students.length === 0 ? (
          <p className="text-[14.3px] leading-[1.55] text-muted">개별 목표를 둔 학생이 없어요. 모두 학급 공동 목표 활동으로 함께해요.</p>
        ) : (
          <ul className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
            {students.map((s) => {
              const goal = s.goal?.text ?? (state.typedGoals[s.id]?.trim() || '개별 목표 (아직 쓰지 않음)')
              const picks = state.adjustPicks[s.id] ?? []
              const inClass = adjustsOf(s.id)
                .filter((a) => picks.includes(a.id))
                .map((a) => `${a.text} (${a.when})`)
                .join(' / ')
              const homeTone = s.home ? GREEN : 'text-muted'
              return (
                <li key={s.id} className="flex min-w-0 flex-col gap-2.5 rounded-[14px] border border-line bg-white p-4" aria-label={`${s.name} 개별 계획`}>
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-peach-t">
                      <Character name={CAST_BY_ID.get(s.id) ?? 'cast-kongi'} size="xs" decorative />
                    </span>
                    <span className="text-[16px] leading-[1.5] font-bold text-ink">{s.name}</span>
                    <span className="flex-1" />
                    {s.goal ? <AreaTag area={s.goal.area} size={12.5} /> : null}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13.3px] leading-[1.5] font-bold text-muted">개별 목표</span>
                    {edit(`goal:${s.id}`, goal, `${s.name} 개별 목표`, 'text-[15px] leading-[1.5] font-bold text-ink')}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13.3px] leading-[1.5] font-bold text-muted">학교 조정</span>
                    {edit(`adjust:${s.id}`, inClass || '고른 조정 없음', `${s.name} 학교 조정`, 'text-[14px] leading-[1.5] text-ink')}
                  </div>
                  <p className={`mt-auto border-t border-[#ece9f2] pt-2.5 text-[14px] leading-[1.5] ${homeTone}`}>
                    <span className="font-bold">가정과 이어 가기 · </span>
                    {edit(
                      `home:${s.id}`,
                      s.home ? `${s.home.text} · ${s.home.date}` : '10월 상담에서 정한 일이 없어요',
                      `${s.name} 가정과 이어 가기`,
                      `text-[14px] leading-[1.5] ${homeTone}`,
                    )}
                  </p>
                  <p className="-mt-1 text-[13.3px] leading-[1.5] text-muted">
                    <span>다시 볼 때 · </span>
                    {edit(`review:${s.id}`, s.review ?? '2주 뒤 · 다시 보기', `${s.name} 다시 볼 때`, 'text-[13.3px] leading-[1.5] text-muted')}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      {/* 확인과 다시 보기 + 확정 */}
      <section className="flex flex-col gap-3 rounded-[16px] bg-lav-t px-5 py-4 md:flex-row md:items-center md:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className={`text-[15px] leading-[1.55] font-bold ${PURPLE}`}>확인과 다시 보기</h3>
          {lines.map((line, i) => (
            <p key={i} className="text-[14px] leading-[1.55] text-ink">
              {edit(`line:${i}`, line, `확인과 다시 보기 ${i + 1}`, 'text-[14px] leading-[1.55] text-ink')}
            </p>
          ))}
          <p className="mt-1 text-[13.8px] leading-[1.55] text-muted">{done ? DONE_NOTE : CONFIRM_NOTE}</p>
        </div>
        {confirmAction && !done ? <div className="shrink-0">{confirmAction}</div> : null}
      </section>

      {done ? (
        <div className="step-in flex flex-col gap-4 rounded-[16px] border border-line bg-white p-5 md:flex-row md:items-center">
          <Character name="emo-joy" size="md" decorative />
          <p className="min-w-0 flex-1 text-[15px] text-ink">계획을 저장했어요. 4주 동안 기록이 쌓이면 10월 리포트 초안에 함께 담겨요.</p>
          <TaskEnd current="/new/s3/teacher" />
        </div>
      ) : null}
    </div>
  )
}
