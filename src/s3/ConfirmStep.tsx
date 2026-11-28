import type { ReactNode } from 'react'
import { STUDENT } from '../data/mock.ts'
import { ACTIVITIES, CLASS_GOAL, CONFIRM_NOTE, DONE_NOTE, PARENT_TOPIC, PREP_ORDER, SLOT } from '../data/mockS3.ts'
import { Card, Character } from '../ui/index.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import type { Plan } from './state.ts'

/** 확정 화면: 박스 대신 확정된 계획안을 한 장으로 (11/28 고객 코멘트). */
function PlanRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-line py-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="text-[13.5px] font-bold text-ink">{label}</dt>
      <dd className="text-[15px] leading-relaxed">{children}</dd>
    </div>
  )
}

function PlanDoc({ plan }: { plan: Plan }) {
  const activity = ACTIVITIES[plan.activity]
  const slot = SLOT[plan.slot]
  const later = ACTIVITIES[PREP_ORDER.find((id) => id !== plan.activity) ?? 'weather']
  return (
    <Card className="px-6 py-7 md:px-10 md:py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-bold text-muted">11월 개별 지원 계획안</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em]">
            {STUDENT.name} · {CLASS_GOAL.text}
          </h2>
        </div>
        <Character name="str-together" size="md" decorative className="max-sm:hidden" />
      </div>
      <dl className="mt-4">
        <PlanRow label="반 전체 목표">
          {CLASS_GOAL.text} <span className="text-[13px] text-muted">({CLASS_GOAL.from})</span>
        </PlanRow>
        <PlanRow label="이렇게 정한 까닭">
          {activity.basis.map((b) => `「${b.label}」`).join(', ')} 활동 기록을 바탕으로 AI가 추천하고, 대화로 학급 사정에 맞게 다듬었어요.
        </PlanRow>
        <PlanRow label="지금 시작할 지원">
          <b>{activity.title[plan.slot]}</b>
          <br />
          {activity.desc[plan.slot]}
        </PlanRow>
        <PlanRow label="언제 · 어떻게">
          {slot.time} · {slot.confirmNote} · 자료: {plan.materialFound ? `${activity.material.name} ${activity.material.where}` : '정하지 않음'}
        </PlanRow>
        <PlanRow label="더 준비할 조건">
          {later.name} — {later.needs}
        </PlanRow>
        <PlanRow label="학부모와 상의할 것">
          {PARENT_TOPIC.text} — {PARENT_TOPIC.when}
        </PlanRow>
      </dl>
    </Card>
  )
}

export default function ConfirmStep({ plan, done }: { plan: Plan; done: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <PlanDoc plan={plan} />
      {done ? (
        <Card className="flex flex-col gap-4 md:flex-row md:items-center">
          <Character name="emo-joy" size="md" decorative />
          <div className="min-w-0 flex-1">
            <p className="text-[15px]">{DONE_NOTE}</p>
          </div>
          <TaskEnd current="/new/s3/teacher" />
        </Card>
      ) : (
        <Card>
          <h2 className="text-[12.5px] font-bold text-muted">확정하면</h2>
          <p className="mt-1 text-[14.5px]">{CONFIRM_NOTE}</p>
        </Card>
      )}
    </div>
  )
}
