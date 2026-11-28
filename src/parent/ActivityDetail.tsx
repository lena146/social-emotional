import { SHEET_BY_RECORD } from '../data/mock.ts'
import { ActivitySheet, Button, Card, Chip } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import type { ActivityCard } from './ParentReport.tsx'
import PhoneScreen from './PhoneScreen.tsx'

/** P1a2 활동 자세히: 활동지 + 선생님이 본 모습 + 이 활동에서 배운 것. */
export default function ActivityDetail({ card, onBack }: { card: ActivityCard; onBack: () => void }) {
  const sheet = SHEET_BY_RECORD[card.recordId]
  const area = card.record.area
  return (
    <PhoneScreen
      title="활동 자세히"
      onBack={onBack}
      right={AREA_NAME[area]}
      scrollKey={card.recordId}
      footer={
        <Button block onClick={onBack}>
          목록으로
        </Button>
      }
    >
      {sheet ? (
        <div className="overflow-hidden rounded-[16px] border border-line">
          <ActivitySheet id={sheet} className="rounded-none border-0" />
        </div>
      ) : null}
      <div>
        <Chip kind="area" area={area} />
        <h1 className="mt-1.5 text-[19px] font-extrabold text-ink">{card.record.activity}</h1>
        <p className="text-[13px] text-muted">{card.when}</p>
      </div>
      <Card className="px-4 py-3.5">
        <div className="text-[12.5px] font-bold text-muted">선생님이 본 모습</div>
        <p className="mt-1 text-[14.5px] text-ink">{card.teacherSaw}</p>
      </Card>
      <Card tone={`area-${area}`} className="px-4 py-3.5">
        <div className="text-[12.5px] font-bold text-muted">이 활동에서 배운 것</div>
        <p className="mt-1 text-sm text-ink">{card.learned}</p>
      </Card>
    </PhoneScreen>
  )
}
