import { CHANGE_JOURNEY, PERIOD, RECORDS, RECORD_DAYS, STRENGTHS, SUMMARY_POINTS } from '../data/mock.ts'
import type { DraftSentence } from '../data/mock.ts'
import { Card, Character, Chip } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AREA_DOT, AREA_ORDER, AreaHead, SentenceRow } from './parts.tsx'

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

type Props = {
  /** 고른 기록으로 보이는 문장(고친 글 반영). */
  sentences: DraftSentence[]
  appliedIds: string[]
  onApply: (id: string) => void
  onEdit: (id: string) => void
}

/** T1b 리포트 초안: 한 달 요약 + 영역별 문장(1-A) + 기록 지도(2-A) + 기록에서 보인 점(3-A). */
export default function DraftStep({ sentences, appliedIds, onApply, onEdit }: Props) {
  const applied = new Set(appliedIds)
  const summary = sentences.find((sentence) => sentence.section === 'summary')
  const areaSentences = sentences.filter((sentence) => sentence.section.startsWith('area-'))
  const appliedCount = areaSentences.filter((sentence) => applied.has(sentence.id)).length

  return (
    <div className="flex flex-col gap-5">
      {summary ? <SummaryCard text={summary.text} /> : null}

      <div className="flex items-baseline gap-2.5">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">무엇을 배웠나</h2>
        <span className="text-sm text-muted">
          문장 {areaSentences.length}개 · {appliedCount}개 적용됨
        </span>
      </div>
      <div className="grid gap-3.5 lg:grid-cols-2">
        {AREA_ORDER.map((area) => {
          const list = areaSentences.filter((sentence) => sentence.section === `area-${area}`)
          if (list.length === 0) return null
          return (
            <Card key={area} className="px-5 py-5">
              <AreaHead area={area} end={`${list.length}문장`} />
              <div className="mt-3 flex flex-col gap-1.5">
                {list.map((sentence) => (
                  <SentenceRow
                    key={sentence.id}
                    text={sentence.text}
                    applied={applied.has(sentence.id)}
                    onApply={() => onApply(sentence.id)}
                    onEdit={() => onEdit(sentence.id)}
                  />
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-3.5 lg:grid-cols-[1.25fr_1fr]">
        <RecordMap />
        <SeenCard sentences={sentences} />
      </div>
    </div>
  )
}

function SummaryCard({ text }: { text: string }) {
  return (
    <section aria-label="한 달 요약" className="rounded-card border-[1.5px] border-ink bg-lav-t px-5 py-5 shadow-pick md:px-6">
      <div className="flex items-center gap-4 md:gap-5">
        <Character name="emo-joy" size="md" decorative className="max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[12.5px] font-bold text-muted">한 달 요약</span>
            <Chip kind="ai" />
          </div>
          <p className="mt-1.5 text-xl leading-snug font-extrabold tracking-[-0.02em] text-ink md:text-[25px] md:leading-[1.35]">{text}</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-2.5 md:grid-cols-3">
        {SUMMARY_POINTS.map((point) => (
          <div key={point.label} className="rounded-[14px] bg-white px-3.5 py-3">
            <dt className="text-[12.5px] font-bold text-ink">{point.label}</dt>
            <dd className="mt-1 text-[14.5px] leading-normal text-ink">{point.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** 고민 2-A: 한 달 기록을 점으로. 점 하나 = 그 영역 활동 기록이 남은 날. */
function RecordMap() {
  return (
    <Card className="px-5 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">{PERIOD.label} 기록 지도</h2>
        <span className="text-[13px] text-muted">점 하나 = 그 영역 활동 기록이 남은 날</span>
      </div>
      <div className="mt-3.5 grid grid-cols-[96px_1fr_36px] items-center gap-x-3 gap-y-2.5 sm:grid-cols-[120px_1fr_40px]">
        {AREA_ORDER.map((area) => {
          const days = new Set(RECORD_DAYS[area])
          return (
            <div key={area} className="contents">
              <span className="text-[13.5px] font-semibold text-ink">{AREA_NAME[area]}</span>
              <div className="grid grid-cols-[repeat(31,minmax(0,1fr))] gap-[3px]" role="img" aria-label={`${AREA_NAME[area]} 기록이 남은 날 ${days.size}일`}>
                {DAYS.map((day) => (
                  <i key={day} className={`block aspect-square rounded-[3px] ${days.has(day) ? AREA_DOT[area] : 'bg-[#F1EEF5]'}`} />
                ))}
              </div>
              <span className="text-right text-[13px] text-muted">{days.size}일</span>
            </div>
          )
        })}
        <span />
        <div className="flex justify-between text-[13px] text-muted">
          <span>10/1</span>
          <span>10/15</span>
          <span>10/31</span>
        </div>
        <span />
      </div>
    </Card>
  )
}

/** 고민 3-A: 강점 캐릭터(행동 이름) + 시간이 필요한 부분 + 변화 여정. */
function SeenCard({ sentences }: { sentences: DraftSentence[] }) {
  const byId = new Map(sentences.map((sentence) => [sentence.id, sentence]))
  const strengths = STRENGTHS.flatMap((item) => {
    const sentence = byId.get(item.sentenceId)
    return sentence ? [{ ...item, text: sentence.text }] : []
  })
  const needs = sentences.filter((sentence) => sentence.section === 'difficulties')
  const journey = byId.get(CHANGE_JOURNEY.sentenceId) ? CHANGE_JOURNEY.steps : []
  const dateOf = (id: string) => {
    const date = RECORDS.find((record) => record.id === id)?.date
    return date ? `${Number(date.slice(5, 7))}/${Number(date.slice(8))}` : ''
  }

  return (
    <Card className="px-5 py-5">
      <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">기록에서 보인 점</h2>
      {strengths.length > 0 ? (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {strengths.map((item) => (
            <div key={item.sentenceId} className="flex items-center gap-2.5">
              <Character name={item.character} size="md" decorative />
              <div className="min-w-0">
                <div className="text-[12.5px] font-bold text-muted">확인된 강점</div>
                <b className="text-base text-ink">{item.name}</b>
                <div className="text-[13px] text-muted">{item.text}</div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {needs.map((sentence) => (
        <Card key={sentence.id} tone="need" className="mt-3 border-0 px-3.5 py-3">
          <div className="text-[12.5px] font-bold text-muted">시간이 필요한 부분</div>
          <div className="text-sm text-ink">{sentence.text}</div>
        </Card>
      ))}
      {journey.length > 0 ? (
        <div className="mt-3">
          <div className="text-[12.5px] font-bold text-muted">기록으로 확인되는 변화</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[13px]">
            {journey.map((step, index) => (
              <span key={step.label} className="flex items-center gap-1.5">
                {index > 0 ? <span aria-hidden>→</span> : null}
                {index === journey.length - 1 ? (
                  <Chip kind="area" area="relation">
                    {step.label}
                  </Chip>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-soft px-3 py-0.5 text-[13px] leading-5 font-semibold text-ink">
                    {step.label}
                  </span>
                )}
              </span>
            ))}
            <span className="ml-auto text-muted">{journey.map((step) => dateOf(step.recordId)).join(' → ')}</span>
          </div>
        </div>
      ) : null}
    </Card>
  )
}
