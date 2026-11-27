import { SECTION_LABELS, visibleSentences } from '../data/mock.ts'
import type { SectionId } from '../data/mock.ts'
import { SentenceSources } from './SourceTags.tsx'

const SECTION_ORDER = Object.keys(SECTION_LABELS) as SectionId[]

type Props = {
  selectedIds: string[]
  sentenceText: Record<string, string>
  deletedIds: string[]
}

export default function DraftStep({ selectedIds, sentenceText, deletedIds }: Props) {
  const deleted = new Set(deletedIds)
  const sentences = visibleSentences(selectedIds).filter((sentence) => !deleted.has(sentence.id))
  const grouped = SECTION_ORDER.map((id) => ({
    id,
    label: SECTION_LABELS[id],
    items: sentences.filter((sentence) => sentence.section === id),
  })).filter((section) => section.items.length > 0)

  return (
    <div className="space-y-6">
      {grouped.map((section) => (
        <section key={section.id} className="space-y-4 rounded-[18px] bg-card p-5 md:p-6">
          <h2 className="text-lg font-bold text-ink">{section.label}</h2>
          <div className="space-y-5">
            {section.items.map((sentence) => (
              <SentenceSources key={sentence.id} sentenceId={sentence.id} evidenceIds={sentence.evidenceIds}>
                <p className="text-base leading-8 text-ink">{sentenceText[sentence.id] ?? sentence.text}</p>
              </SentenceSources>
            ))}
          </div>
        </section>
      ))}

      {grouped.length === 0 ? (
        <p className="rounded-[18px] bg-card px-6 py-10 text-center text-base text-muted">
          선택한 기록으로 만들 문장이 없습니다. 기록을 더 골라 주세요.
        </p>
      ) : null}
    </div>
  )
}
