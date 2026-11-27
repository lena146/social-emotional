import { AREAS, PERIOD, SECTION_LABELS, STUDENT, visibleSentences } from '../data/mock.ts'
import type { DraftSentence, SectionId } from '../data/mock.ts'
import { AREA_CLASS } from './areas.ts'
import { SentenceSources } from './SourceTags.tsx'

const SECTION_ORDER = Object.keys(SECTION_LABELS) as SectionId[]
const AREA_SECTIONS: SectionId[] = ['area-mind', 'area-self', 'area-relation', 'area-community']

type Props = {
  selectedIds: string[]
}

export default function DraftStep({ selectedIds }: Props) {
  const grouped = SECTION_ORDER.map((id) => ({
    id,
    label: SECTION_LABELS[id],
    items: visibleSentences(selectedIds).filter((sentence) => sentence.section === id),
  })).filter((section) => section.items.length > 0)

  const summary = grouped.find((section) => section.id === 'summary')
  const areas = grouped.filter((section) => AREA_SECTIONS.includes(section.id))
  const strengths = grouped.find((section) => section.id === 'strengths')
  const difficulties = grouped.find((section) => section.id === 'difficulties')
  const changes = grouped.find((section) => section.id === 'changes')
  const wishes = grouped.find((section) => section.id === 'wishes')

  return (
    <div className="space-y-6">
      <p className="text-base text-muted">
        학급 리포트 관리 › 학생별 월간 리포트 ›{' '}
        <span className="font-semibold text-point-ink">
          {STUDENT.name} 학생 ({PERIOD.label} 리포트 초안)
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-ink">{STUDENT.name} 학생</h1>
        <span className="rounded-full bg-card px-3 py-1 text-sm font-semibold text-point-ink">
          {STUDENT.classLabel}
        </span>
        <span className="text-base font-semibold">{PERIOD.label} 사회정서학습 리포트 초안</span>
      </div>
      <div className="rounded-[18px] bg-point px-5 py-4 text-base leading-8 text-point-ink">
        AI가 만든 초안입니다. 출처를 확인하고 수정해 주세요.
      </div>

      {summary ? <SectionCard title={summary.label} sentences={summary.items} /> : null}

      {areas.length > 0 ? (
        <div className="grid grid-cols-2 gap-5">
          {areas.map((section) => {
            const area = AREAS.find((item) => section.id === `area-${item.id}`)
            return (
              <section key={section.id} className="space-y-4 rounded-[18px] bg-card p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                  {area ? <span className={`h-2.5 w-2.5 rounded-full ${AREA_CLASS[area.id].bar}`} /> : null}
                  {section.label}
                </h2>
                <div className="space-y-4">
                  {section.items.map((sentence) => (
                    <Sentence key={sentence.id} sentence={sentence} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      ) : null}

      {strengths || difficulties ? (
        <div className="grid grid-cols-2 gap-5">
          {strengths ? (
            <SectionCard title={strengths.label} sentences={strengths.items} />
          ) : null}
          {difficulties ? (
            <SectionCard title={difficulties.label} sentences={difficulties.items} />
          ) : null}
        </div>
      ) : null}

      {changes ? <SectionCard title={changes.label} sentences={changes.items} /> : null}
      {wishes ? <SectionCard title={wishes.label} sentences={wishes.items} /> : null}

      {grouped.length === 0 ? (
        <p className="rounded-[18px] bg-card px-6 py-10 text-center text-base leading-8 text-muted">
          선택한 기록으로 보여줄 문장이 없습니다.
        </p>
      ) : null}
    </div>
  )
}

function SectionCard({ title, sentences }: { title: string; sentences: DraftSentence[] }) {
  return (
    <section className="space-y-4 rounded-[18px] bg-card p-6">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <div className="space-y-4">
        {sentences.map((sentence) => (
          <Sentence key={sentence.id} sentence={sentence} />
        ))}
      </div>
    </section>
  )
}

function Sentence({ sentence }: { sentence: DraftSentence }) {
  return (
    <SentenceSources
      sentenceId={sentence.id}
      evidenceIds={sentence.evidenceIds}
      className="rounded-[18px] bg-soft px-4 py-3"
    >
      <p className="text-base leading-8">{sentence.text}</p>
    </SentenceSources>
  )
}
