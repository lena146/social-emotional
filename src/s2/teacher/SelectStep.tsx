// 교사 1단계: 함께 볼 자료 고르기
import { useState } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { DRAFT, RECORDS, SECTION_LABELS, STUDENT } from '../../data/mock.ts'
import type { SectionId } from '../../data/mock.ts'
import { COUNSEL_INFO, SHARED_ITEM_RANGE } from '../../data/mockS2.ts'
import Speech from '../Speech.tsx'
import { SourceTags } from '../SourceTags.tsx'
import FlowStrip from './FlowStrip.tsx'

const SECTION_ORDER = Object.keys(SECTION_LABELS) as SectionId[]

type Props = {
  selected: string[]
  asks: Record<string, string>
  locked: boolean
  onToggle: (sentenceId: string) => void
  onAsk: (sentenceId: string, text: string) => void
}

export default function SelectStep({ selected, asks, locked, onToggle, onAsk }: Props) {
  const picked = new Set(selected)
  const [openSections, setOpenSections] = useState<SectionId[]>(() =>
    SECTION_ORDER.filter((id) => DRAFT.some((s) => s.section === id && picked.has(s.id))),
  )
  const chosen = DRAFT.filter((sentence) => picked.has(sentence.id))
  const highlightIds = chosen.flatMap((sentence) => sentence.evidenceIds)

  function toggleSection(id: SectionId) {
    setOpenSections((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold text-ink md:text-2xl">
          {COUNSEL_INFO.title} · {STUDENT.name}
        </h1>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-sm font-semibold text-ink">
          <CalendarDays className="h-4 w-4 text-accent" aria-hidden />
          {COUNSEL_INFO.counselDateLabel}
        </span>
      </div>
      <p className="text-base text-muted">
        {locked
          ? '학부모에게 보낸 자료입니다.'
          : `상담에서 학부모와 함께 볼 리포트 문장을 ${SHARED_ITEM_RANGE.min}~${SHARED_ITEM_RANGE.max}개 고르세요.`}
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_440px]">
        <section className="space-y-3" aria-label="리포트 문장">
          {SECTION_ORDER.map((sectionId) => {
            const items = DRAFT.filter((sentence) => sentence.section === sectionId)
            const count = items.filter((sentence) => picked.has(sentence.id)).length
            const open = openSections.includes(sectionId)
            return (
              <div key={sectionId} className="rounded-[18px] bg-card">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleSection(sectionId)}
                  className="flex w-full items-center justify-between rounded-[18px] px-5 py-4 text-left hover:bg-soft"
                >
                  <span className="text-lg font-bold">
                    {SECTION_LABELS[sectionId]}
                    <span className="ml-2 text-base font-normal text-muted">
                      {count > 0 ? `${count}개 고름` : `${items.length}문장`}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                <div className={`reveal ${open ? 'open' : ''}`} inert={!open}>
                  <div className="reveal-inner">
                    <ul className="space-y-1 px-3 pb-3">
                      {items.map((sentence) => {
                        const on = picked.has(sentence.id)
                        return (
                          <li key={sentence.id} className={`rounded-[14px] px-3 py-3 ${on ? 'bg-soft' : ''}`}>
                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={on}
                                disabled={locked}
                                tabIndex={open ? 0 : -1}
                                onChange={() => onToggle(sentence.id)}
                                className="mt-1.5 h-5 w-5 shrink-0 accent-action"
                              />
                              <span className="text-base leading-7">{sentence.text}</span>
                            </label>
                            <div className="pl-8">
                              <SourceTags scope={`pick-${sentence.id}`} recordIds={sentence.evidenceIds} />
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24" aria-label="고른 자료">
          <div className="rounded-[18px] bg-card p-5">
            <FlowStrip highlightIds={highlightIds} />
          </div>
          <div className="rounded-[18px] bg-card p-5">
            <h2 className="text-lg font-bold">
              고른 자료 <span className="text-accent">{chosen.length}</span>
            </h2>
            {chosen.length === 0 ? (
              <p className="mt-3 text-base text-muted">왼쪽에서 문장을 고르면 여기에 모입니다.</p>
            ) : (
              <ol className="mt-3 space-y-4 pr-1 lg:max-h-[calc(100vh-26rem)] lg:overflow-y-auto">
                {chosen.map((sentence, index) => {
                  const words = RECORDS.find((r) => sentence.evidenceIds.includes(r.id) && r.childWords)?.childWords
                  return (
                    <li key={sentence.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
                      <p className="text-base leading-7">
                        <span className="mr-1 font-bold text-accent">{index + 1}</span>
                        {sentence.text}
                      </p>
                      {words ? (
                        <div className="mt-2">
                          <Speech text={words} />
                        </div>
                      ) : null}
                      <label className="mt-3 block">
                        <span className="text-sm text-muted">학부모에게 여쭤보고 싶은 점 (선택)</span>
                        <input
                          type="text"
                          value={asks[sentence.id] ?? ''}
                          disabled={locked}
                          maxLength={120}
                          onChange={(event) => onAsk(sentence.id, event.target.value)}
                          className="mt-1 w-full rounded-[12px] border border-line bg-card px-3 py-2 text-base disabled:bg-soft disabled:text-muted"
                        />
                      </label>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
