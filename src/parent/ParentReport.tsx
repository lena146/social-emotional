import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { DRAFT, PARENT_ACTIVITIES, PERIOD, READING_FLOW, REPORT_NOTICE, SHEET_BY_RECORD, STRENGTHS, STUDENT } from '../data/mock.ts'
import type { ParentActivity, SelRecord } from '../data/mock.ts'
import { countParent } from '../lib/logParent.ts'
import type { SharedReport } from '../lib/storage.ts'
import { ActivitySheet, Button, Card, Character, Chip } from '../ui/index.ts'
import ActivityDetail from './ActivityDetail.tsx'
import AskSheet from './AskSheet.tsx'
import ChatPanel from './chat/ChatPanel.tsx'
import type { ChatContext } from './chat/chatStore.ts'
import PhoneScreen from './PhoneScreen.tsx'
import ReadingGuide from './ReadingGuide.tsx'
import RecordSheet from './RecordSheet.tsx'

// 다른 화면에서 이 파일의 부품을 찾을 때를 위해 다시 내보냅니다.
export { default as RecordSheet } from './RecordSheet.tsx'

const ORIGINAL_TEXT = new Map(DRAFT.map((sentence) => [sentence.id, sentence.text]))

export type ActivityCard = ParentActivity & { record: SelRecord; text: string }

/** 공유된 기록 가운데 활동 카드로 보일 것. 교사가 그 문장을 고쳤으면 고친 문장을 씁니다. */
export function activityCards(report: SharedReport): ActivityCard[] {
  const shared = new Map(report.records.map((record) => [record.id, record]))
  return PARENT_ACTIVITIES.flatMap((item) => {
    const record = shared.get(item.recordId)
    if (!record) return []
    const sentence = report.sentences.find((entry) => entry.id === item.sentenceId)
    const edited = sentence && sentence.text !== ORIGINAL_TEXT.get(sentence.id)
    return [{ ...item, record, text: edited ? sentence.text : item.line }]
  })
}

const REPORT_HEAD = `${STUDENT.name} · ${STUDENT.classLabel}`

type HomeProps = {
  report: SharedReport
  onActivity?: (recordId: string) => void
  onGuide?: () => void
  onAsk?: () => void
  end?: ReactNode
}

/** P1a 리포트 홈 (고민 4-B): 요약 → 활동 이미지 카드가 크게 세로로 → 강점 → 읽는 법 입구 → 안내 문구. 아래 고정 「AI에게 묻기」. */
export function ParentHomeScreen({ report, onActivity, onGuide, onAsk, end }: HomeProps) {
  const summary = report.sentences.find((sentence) => sentence.section === 'summary')
  const cards = activityCards(report)
  const strength = STRENGTHS.flatMap((item) => {
    const sentence = report.sentences.find((entry) => entry.id === item.sentenceId)
    return sentence ? [{ ...item, text: sentence.text }] : []
  })[0]

  return (
    <PhoneScreen
      title="이음"
      right={REPORT_HEAD}
      footer={
        <Button block onClick={onAsk}>
          <span aria-hidden>✦</span> AI에게 묻기
        </Button>
      }
    >
      <section
        aria-label="한 달 요약"
        className="flex items-center gap-2.5 rounded-[16px] border-[1.5px] border-ink bg-peach-t px-4 py-3.5 shadow-pick"
      >
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-bold text-muted">사회정서학습 리포트 · {PERIOD.label}</div>
          <h1 className="text-[21px] leading-tight font-extrabold text-ink">
            {STUDENT.name}이의 {PERIOD.label}
          </h1>
          {summary ? <p className="mt-1 text-sm leading-[1.55] text-ink">{summary.text}</p> : null}
        </div>
        <Character name="emo-joy" size="md" decorative />
      </section>

      {cards.length > 0 ? (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">이번 달 활동</h2>
            <span className="text-[13px] text-muted">{cards.length}개</span>
          </div>
          {cards.map((card) => (
            <button
              key={card.recordId}
              type="button"
              onClick={() => onActivity?.(card.recordId)}
              className="block overflow-hidden rounded-[16px] border border-line bg-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {SHEET_BY_RECORD[card.recordId] ? (
                <ActivitySheet id={SHEET_BY_RECORD[card.recordId]} className="rounded-none border-0 border-b border-line" />
              ) : null}
              <span className="block px-3.5 py-3">
                <Chip kind="area" area={card.record.area} />
                <span className="mt-1.5 block text-base font-extrabold text-ink">{card.record.activity}</span>
                <span className="mt-0.5 block text-sm text-ink">{card.text}</span>
              </span>
            </button>
          ))}
        </>
      ) : null}

      {strength ? (
        <Card className="flex items-center gap-2.5 px-4 py-3.5">
          <Character name={strength.character} size="md" decorative />
          <div className="min-w-0">
            <div className="text-[12.5px] font-bold text-muted">확인된 강점</div>
            <b className="text-[15px] text-ink">{strength.name}</b>
            <div className="text-[13.5px] text-ink">{strength.text}</div>
          </div>
        </Card>
      ) : null}

      <button
        type="button"
        onClick={onGuide}
        className="flex items-center justify-between rounded-[16px] border border-line bg-card px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="text-sm font-bold text-ink">이 리포트를 읽는 법</span>
        <ChevronRight className="size-4 text-muted" aria-hidden />
      </button>

      <p className="rounded-input bg-[#FAF9FC] px-3 py-2.5 text-[12.5px] text-muted">{REPORT_NOTICE}</p>

      {end ? <div className="pt-2">{end}</div> : null}
    </PhoneScreen>
  )
}

type View = { kind: 'home' } | { kind: 'activity'; recordId: string } | { kind: 'guide' }

type Props = {
  report: SharedReport
  /** 리포트 맨 아래에 붙는 과업 이동 링크(참여자 화면에서만). */
  end?: ReactNode
}

/**
 * 학부모 리포트 (과업 #1, v0.3).
 * 홈(P1a)은 늘 깔려 있고, 활동 자세히(P1a2)·읽는 법(P1b1~3)은 그 위에 덮어 홈 스크롤 위치를 지킵니다.
 * 「AI에게 묻기」는 FF10 대화(폰 화면 전체)를 엽니다.
 */
export default function ParentReport({ report, end }: Props) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const [chat, setChat] = useState<ChatContext | null>(null)
  const [ask, setAsk] = useState<{ initial: string } | null>(null)
  const [records, setRecords] = useState<SelRecord[] | null>(null)

  const shared = new Map(report.records.map((record) => [record.id, record]))
  const summary = report.sentences.find((sentence) => sentence.section === 'summary')
  const card = view.kind === 'activity' ? activityCards(report).find((item) => item.recordId === view.recordId) : undefined

  function openSummaryChat() {
    countParent('chatOpens')
    setChat({
      key: 'summary',
      topic: 'summary',
      label: `${STUDENT.name}이의 ${PERIOD.label} 요약`,
      text: summary?.text,
      recordIds: summary ? summary.evidenceIds : report.records.map((record) => record.id),
    })
  }

  return (
    <div className="relative h-full bg-white">
      <div className="h-full" inert={view.kind !== 'home'}>
        <ParentHomeScreen
          report={report}
          end={end}
          onAsk={openSummaryChat}
          onActivity={(recordId) => {
            countParent('activityOpens')
            setView({ kind: 'activity', recordId })
          }}
          onGuide={() => {
            countParent('guideOpens')
            setView({ kind: 'guide' })
          }}
        />
      </div>

      {card ? (
        <div className="absolute inset-0 z-10">
          <ActivityDetail card={card} onBack={() => setView({ kind: 'home' })} />
        </div>
      ) : null}

      {view.kind === 'guide' ? (
        <div className="absolute inset-0 z-10">
          <ReadingGuide
            onClose={() => setView({ kind: 'home' })}
            onFinished={() => countParent('guideFinished')}
            onAskTeacher={() => {
              countParent('guideToAsk')
              setAsk({ initial: READING_FLOW.count.askDraft })
            }}
          />
        </div>
      ) : null}

      {chat ? (
        <ChatPanel
          key={chat.key}
          context={chat}
          shared={shared}
          onOpenRecords={(list) => {
            countParent('recordOpens')
            setRecords(list)
          }}
          onClose={() => setChat(null)}
        />
      ) : null}

      {ask ? <AskSheet initial={ask.initial} onClose={() => setAsk(null)} /> : null}

      {records ? <RecordSheet records={records} onClose={() => setRecords(null)} /> : null}
    </div>
  )
}
