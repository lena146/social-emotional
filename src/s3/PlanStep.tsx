import type { ReactNode } from 'react'
import { ACTIVITIES, ALT_ORDER, CLASS_GOAL, SLOT, type ActivityId } from '../data/mockS3.ts'
import type { AreaId } from '../data/mock.ts'
import { ActivitySheet, Button, Card, Chip } from '../ui/index.ts'
import type { Changed, Plan } from './state.ts'

const AREA_DOT: Record<AreaId, string> = {
  mind: 'bg-[#FF9F7E]',
  self: 'bg-[#A88DF5]',
  relation: 'bg-[#5FC79F]',
  community: 'bg-[#F2C14E]',
}

/** 노란 표시: 마지막 대화로 바뀐 자리 */
function Mark({ on, children }: { on: boolean; children: ReactNode }) {
  return on ? <span className="rounded-md bg-hl px-1">{children}</span> : <>{children}</>
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-0.5 text-[12.5px] font-semibold whitespace-nowrap">
      {label} · {children}
    </span>
  )
}

export function GoalRow() {
  return (
    <Card pad={false} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-5 py-3.5">
      <span className="text-[12.5px] font-bold text-muted">{CLASS_GOAL.label}</span>
      <b className="text-[15px]">{CLASS_GOAL.text}</b>
      <span className="ml-auto text-[13px] text-muted">{CLASS_GOAL.from}</span>
    </Card>
  )
}

export default function PlanStep({ plan, changed, onSwap }: { plan: Plan; changed: Changed[]; onSwap: (id: ActivityId) => void }) {
  const activity = ACTIVITIES[plan.activity]
  const slot = SLOT[plan.slot]
  const alts = ALT_ORDER.filter((id) => id !== plan.activity)
  const has = (key: Changed) => changed.includes(key)

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <GoalRow />

      <Card tone="pick" pad={false} className="bg-lav-t! px-6 py-[22px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-bold text-muted">지금 시작할 지원</span>
          <Chip kind="ai">AI 추천 · 대화로 바뀜</Chip>
        </div>
        <h2 className="mt-1.5 text-[22px] leading-snug font-extrabold" aria-live="polite">
          <Mark on={has('title')}>{activity.title[plan.slot]}</Mark>
        </h2>
        <p className="mt-1.5 text-[14.5px] text-muted">{activity.desc[plan.slot]}</p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Fact label="시간">
            <Mark on={has('time')}>{slot.time}</Mark>
          </Fact>
          <Fact label="방법">
            <Mark on={has('method')}>{slot.method}</Mark>
          </Fact>
          <Fact label="자료">
            {plan.materialFound ? <Mark on={has('material')}>{activity.material.name}</Mark> : <span className="text-muted">아직 찾지 않음</span>}
          </Fact>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[13px] text-muted">근거</span>
          {activity.basis.map((basis) => (
            <span
              key={basis.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-white px-2.5 py-px text-[12.5px] leading-5 whitespace-nowrap text-muted"
            >
              <span aria-hidden className={`size-2 rounded-full ${AREA_DOT[basis.area]}`} />
              {basis.label}
            </span>
          ))}
        </div>
      </Card>

      <div className="grid gap-3.5 md:grid-cols-2">
        <Card>
          <h3 className="text-[12.5px] font-bold text-muted">AI가 찾은 자료</h3>
          {plan.materialFound ? (
            <div className="mt-2 flex items-center gap-2.5">
              <ActivitySheet id={activity.material.sheet} className="w-[150px] shrink-0" />
              <p className="min-w-0 text-[13.5px]">
                {activity.material.name} {activity.material.where}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[13.5px] text-muted">아직 찾지 않았어요. 오른쪽 대화에서 「자료 찾기」를 눌러 보세요.</p>
          )}
        </Card>
        <Card>
          <h3 className="text-[12.5px] font-bold text-muted">다른 추천</h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-[14px]">
            {alts.map((id) => (
              <li key={id} className="flex items-center justify-between gap-3">
                <span className="min-w-0">{ACTIVITIES[id].name}</span>
                <Button size="sm" variant="secondary" onClick={() => onSwap(id)}>
                  바꾸기
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
