import type { ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { Character } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AreaTag, Avatar, EditableText, Tag } from './parts.tsx'
import { adjustsOf, type S3State } from './state.ts'
import { CLASS_INFO, CONFIRM_NOTE, DAILY_NOTE, DONE_NOTE, GREEN, PURPLE, STUDENT_BY_ID, reviewLines } from './v04.ts'

type Props = {
  state: S3State
  goalTitle: string
  goalArea: AreaId | null
  goalReason: string
  onEdit: (key: string, text: string) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[22px] border-t border-line pt-[22px]">
      <h3 className={`text-[15px] leading-[1.55] font-bold ${PURPLE}`}>{title}</h3>
      {children}
    </section>
  )
}

/** 3-3 계획 확정: 박스 대신 한 장의 계획서. 문장을 누르면 그 자리에서 고칩니다. */
export default function ConfirmStep({ state, goalTitle, goalArea, goalReason, onEdit }: Props) {
  const done = state.done
  const text = (key: string, fallback: string) => state.edits[key] ?? fallback
  const picked = state.list.filter((a) => state.picked.includes(a.id))
  const materials = Array.from(new Set(picked.flatMap((a) => (a.material ? [a.material.name] : []))))
  const students = state.checked.map((id) => STUDENT_BY_ID.get(id)).filter((s) => s !== undefined)
  const rest = CLASS_INFO.size - students.length
  const lines = reviewLines(goalArea ? AREA_NAME[goalArea] : null, students.length)

  const edit = (key: string, value: string, label: string, className: string) => (
    <EditableText value={text(key, value)} onSave={(next) => onEdit(key, next)} label={label} className={className} readOnly={done} />
  )

  return (
    <div className="flex flex-col gap-5">
      <article className="flex flex-col gap-[22px] rounded-[16px] border border-line bg-white px-6 py-7 md:px-10 md:py-8" aria-label="10월 사회정서학습 계획서">
        <h2 className="text-[24px] leading-[1.55] font-black text-ink">10월 사회정서학습 계획</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Tag>
            {CLASS_INFO.classLabel} · {CLASS_INFO.size}명
          </Tag>
          <Tag>{CLASS_INFO.period} · 4주</Tag>
          <Tag>담임교사</Tag>
          {done ? <Tag tone="relation">확정</Tag> : <Tag tone="hl">확정 전</Tag>}
        </div>

        <Section title="1. 학급 공동 목표">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[21px] leading-[1.55] font-black text-ink">{goalTitle}</p>
            {goalArea ? <AreaTag area={goalArea} /> : null}
            <Tag tone="ink">반 전체</Tag>
          </div>
          <p className="text-[14px] leading-[1.55] text-ink">
            <span>정한 까닭 · </span>
            {edit('reason', goalReason, '정한 까닭', 'text-[14px] leading-[1.55] text-ink')}
          </p>
        </Section>

        <Section title="2. 반 전체 활동 · 주간 계획">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f6f5f9] text-[13.3px] leading-[1.55] font-bold text-muted">
                  <th scope="col" className="w-[330px] py-2 pl-2 font-bold">
                    활동
                  </th>
                  <th scope="col" className="w-[200px] py-2 font-bold">
                    언제
                  </th>
                  {CLASS_INFO.weeks.map((week) => (
                    <th key={week} scope="col" className="w-[110px] py-2 font-bold">
                      {week}
                    </th>
                  ))}
                  <th aria-hidden className="py-2" />
                </tr>
              </thead>
              <tbody>
                {picked.length === 0 ? (
                  <tr className="border-b border-[#ece9f2]">
                    <td colSpan={7} className="py-3 pl-2 text-[14px] text-muted">
                      고른 활동이 없어요. 「2. 활동 고르기」에서 골라 주세요.
                    </td>
                  </tr>
                ) : (
                  picked.map((activity) => (
                    <tr key={activity.id} className="border-b border-[#ece9f2]">
                      <td className="py-3 pl-2 text-[14px] leading-[1.55] font-medium text-ink">{activity.title}</td>
                      <td className="py-3 text-[14.3px] leading-[1.55] text-muted">{activity.when}</td>
                      {activity.weeks.map((on, i) => (
                        <td key={i} className="py-3">
                          {on ? (
                            <span role="img" aria-label={`${i + 1}주 함`} className="block size-3.5 rounded-full bg-[#a99ceb]" />
                          ) : (
                            <span aria-label={`${i + 1}주 안 함`} className="text-[14.3px] text-[#c9c4d6]">
                              –
                            </span>
                          )}
                        </td>
                      ))}
                      <td />
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="text-[14.3px] leading-[1.55] text-muted">
            {DAILY_NOTE}
            {materials.length > 0 ? ` · 자료: ${materials.join(', ')} (학급 자료실)` : ''}
          </p>
        </Section>

        <Section title={`3. 개별 학생 계획 · ${students.length}명`}>
          {students.length === 0 ? (
            <p className="text-[14.3px] leading-[1.55] text-muted">개별 목표를 둔 학생이 없어요. 모두 학급 공동 목표 활동으로 함께해요.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <div className="min-w-[900px]">
                  <div className="grid grid-cols-[110px_260px_260px_240px_minmax(0,1fr)] gap-4 bg-[#f6f5f9] p-2 text-[13.3px] leading-[1.55] font-bold text-muted" role="presentation">
                    <span>학생</span>
                    <span>개별 목표</span>
                    <span>학급 활동 안에서</span>
                    <span>가정과 이어 가기</span>
                    <span>다시 볼 때</span>
                  </div>
                  {students.map((s) => {
                    const goal = s.goal?.text ?? (state.typedGoals[s.id]?.trim() || '개별 목표 (아직 쓰지 않음)')
                    const picks = state.adjustPicks[s.id] ?? []
                    const inClass = adjustsOf(s.id)
                      .filter((a) => picks.includes(a.id))
                      .map((a) => `${a.text} (${a.when})`)
                      .join(' / ')
                    return (
                      <div key={s.id} className="grid grid-cols-[110px_260px_260px_240px_minmax(0,1fr)] items-start gap-4 border-b border-[#ece9f2] px-2 py-3.5">
                        <span className="flex items-center gap-2">
                          <Avatar on size={24} />
                          <span className="text-[15px] leading-[1.55] font-bold text-ink">{s.name}</span>
                        </span>
                        <span className="flex flex-col items-start gap-1">
                          {edit(`goal:${s.id}`, goal, `${s.name} 개별 목표`, 'text-[14px] leading-[1.55] font-bold text-ink')}
                          {s.goal ? <AreaTag area={s.goal.area} /> : null}
                        </span>
                        {edit(`adjust:${s.id}`, inClass || '고른 조정 없음', `${s.name} 학급 활동 안에서`, 'text-[13.5px] leading-[1.55] text-ink')}
                        {edit(
                          `home:${s.id}`,
                          s.home ? `${s.home.text} · ${s.home.date}` : '—',
                          `${s.name} 가정과 이어 가기`,
                          `text-[13.5px] leading-[1.55] ${GREEN}`,
                        )}
                        {edit(`review:${s.id}`, s.review ?? '2주 뒤 · 다시 보기', `${s.name} 다시 볼 때`, 'text-[13.5px] leading-[1.55] text-muted')}
                      </div>
                    )
                  })}
                </div>
              </div>
              <p className="text-[14.3px] leading-[1.55] text-muted">나머지 {rest}명은 학급 공동 목표 활동으로 함께해요.</p>
            </>
          )}
        </Section>

        <Section title="4. 확인과 다시 보기">
          {lines.map((line, i) => (
            <p key={i} className="text-[14px] leading-[1.55] text-ink">
              {edit(`line:${i}`, line, `확인과 다시 보기 ${i + 1}`, 'text-[14px] leading-[1.55] text-ink')}
            </p>
          ))}
          <p className="rounded-[12px] bg-lav-t px-4 py-3 text-[14.3px] leading-[1.55] text-ink">{done ? DONE_NOTE : CONFIRM_NOTE}</p>
        </Section>
      </article>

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
