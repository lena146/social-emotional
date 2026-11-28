import { ACTIVITIES, CONFIRM_NOTE, DONE_NOTE, PARENT_TOPIC, PREP_ORDER, SLOT } from '../data/mockS3.ts'
import { Card, Character } from '../ui/index.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import type { Plan } from './state.ts'

/** 확정 화면 3칸: 지금 시작할 지원 / 더 준비할 조건 / 학부모와 상의할 것 */
function PlanColumns({ plan }: { plan: Plan }) {
  const activity = ACTIVITIES[plan.activity]
  const slot = SLOT[plan.slot]
  const later = ACTIVITIES[PREP_ORDER.find((id) => id !== plan.activity) ?? 'weather']
  return (
    <div className="grid gap-3.5 lg:grid-cols-3">
      <Card tone="pick">
        <div className="flex items-center gap-2">
          <Character name="str-together" size="xs" decorative />
          <h2 className="text-[12.5px] font-bold text-muted">지금 시작할 지원</h2>
        </div>
        <p className="mt-2 text-lg font-extrabold">
          {slot.time} {activity.short}
        </p>
        <p className="mt-1 text-[13px] text-muted">
          {slot.confirmNote} · {plan.materialFound ? activity.material.name : '자료는 정하지 않음'}
        </p>
      </Card>
      <div className="rounded-card bg-sky-t p-5">
        <h2 className="text-[12.5px] font-bold text-muted">더 준비할 조건</h2>
        <p className="mt-2 text-base font-bold">{later.name}</p>
        <p className="mt-1 text-[13px] text-muted">{later.needs}</p>
      </div>
      <div className="rounded-card bg-mint-t p-5">
        <h2 className="text-[12.5px] font-bold text-muted">학부모와 상의할 것</h2>
        <p className="mt-2 text-base font-bold">{PARENT_TOPIC.text}</p>
        <p className="mt-1 text-[13px] text-muted">{PARENT_TOPIC.when}</p>
      </div>
    </div>
  )
}

export default function ConfirmStep({ plan, done }: { plan: Plan; done: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <PlanColumns plan={plan} />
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
