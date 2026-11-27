import { useEffect, useMemo, useRef, useState } from 'react'
import { AREAS, PERIOD, RECORDS, SECTION_LABELS, STUDENT, visibleSentences } from '../data/mock.ts'
import type { AreaId, DraftSentence, HomeActivity, SectionId } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import { AREA_CLASS } from './areas.ts'
import { SentenceSources } from './SourceTags.tsx'

const SECTION_ORDER = Object.keys(SECTION_LABELS) as SectionId[]

type Props = {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  sentenceText: Record<string, string>
  deletedIds: string[]
  teacherNote: string
  homeActivities: HomeActivity[]
  onSentenceText: (id: string, text: string) => void
  onDelete: (id: string) => void
  onRestore: (id: string) => void
  onTeacherNote: (value: string) => void
  onHomeActivity: (id: string, patch: Partial<Pick<HomeActivity, 'title' | 'how' | 'why'>>) => void
  focusRecordId: string | null
  onFocusRecord: (id: string | null) => void
}

export default function EvidenceStep({
  selectedIds,
  areaById,
  sentenceText,
  deletedIds,
  teacherNote,
  homeActivities,
  onSentenceText,
  onDelete,
  onRestore,
  onTeacherNote,
  onHomeActivity,
  focusRecordId,
  onFocusRecord,
}: Props) {
  const picked = new Set(selectedIds)
  const deleted = new Set(deletedIds)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftText, setDraftText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})

  const visible = visibleSentences(selectedIds)
  const active = visible.find((sentence) => sentence.id === activeId) ?? null
  const evidenceOrder = new Set(active?.evidenceIds ?? [])

  const records = useMemo(() => {
    const selected = RECORDS.filter((record) => picked.has(record.id)).map((record) => ({
      ...record,
      area: areaById[record.id] ?? record.area,
    }))
    if (focusRecordId && !selected.some((record) => record.id === focusRecordId)) {
      const extra = RECORDS.find((record) => record.id === focusRecordId)
      if (extra) {
        selected.unshift({ ...extra, area: areaById[extra.id] ?? extra.area })
      }
    }
    return [...selected].sort((a, b) => {
      if (focusRecordId) {
        if (a.id === focusRecordId) return -1
        if (b.id === focusRecordId) return 1
      }
      const aHit = evidenceOrder.has(a.id) ? 0 : 1
      const bHit = evidenceOrder.has(b.id) ? 0 : 1
      if (aHit !== bHit) return aHit - bHit
      return a.date.localeCompare(b.date)
    })
  }, [selectedIds, areaById, activeId, focusRecordId])

  useEffect(() => {
    const targetId = focusRecordId ?? (active ? active.evidenceIds.find((id) => picked.has(id)) : null)
    const panel = listRef.current
    const card = targetId ? cardRefs.current[targetId] : null
    if (!panel || !card) return
    panel.scrollTop = Math.max(0, card.offsetTop - 12)
  }, [activeId, focusRecordId])

  const grouped = SECTION_ORDER.map((id) => ({
    id,
    label: SECTION_LABELS[id],
    items: visible.filter((sentence) => sentence.section === id),
  })).filter((section) => section.items.length > 0)

  function beginEdit(sentence: DraftSentence) {
    setEditingId(sentence.id)
    setDraftText(sentenceText[sentence.id] ?? sentence.text)
    setActiveId(sentence.id)
  }

  function saveEdit(sentence: DraftSentence) {
    onSentenceText(sentence.id, draftText.trim() || sentence.text)
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <p className="text-base text-muted">
        학급 리포트 관리 › 학생별 월간 리포트 ›{' '}
        <span className="font-semibold text-point-ink">
          {STUDENT.name} 학생 ({PERIOD.label} 출처 확인)
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-ink">{STUDENT.name} 학생</h1>
        <span className="rounded-full bg-card px-3 py-1 text-sm font-semibold text-muted">
          {STUDENT.classLabel}
        </span>
        <span className="text-base font-semibold">{PERIOD.label} 출처 확인·수정</span>
      </div>
      <p className="rounded-[18px] bg-point px-5 py-4 text-base leading-8 text-point-ink">
        문장을 누르면 오른쪽에서 그 문장의 출처 기록이 강조됩니다. 문장은 고치거나 지울 수 있습니다.
      </p>

      <div className="grid grid-cols-2 items-start gap-5">
        <div className="space-y-4">
          {grouped.map((section) => (
            <section key={section.id} className="space-y-3 rounded-[18px] bg-card p-5">
              <h2 className="text-lg font-bold text-ink">{section.label}</h2>
              {section.items.map((sentence) => {
                const removed = deleted.has(sentence.id)
                const text = sentenceText[sentence.id] ?? sentence.text
                const edited = text !== sentence.text
                const activeCard = sentence.id === activeId && !focusRecordId
                if (removed) {
                  return (
                    <div
                      key={sentence.id}
                      className="flex items-center justify-between gap-3 rounded-[18px] bg-soft px-4 py-3 text-base text-muted"
                    >
                      <span>이 문장을 삭제했습니다.</span>
                      <button
                        type="button"
                        onClick={() => onRestore(sentence.id)}
                        className="rounded-full px-3 py-1 font-semibold text-accent"
                      >
                        되돌리기
                      </button>
                    </div>
                  )
                }
                return (
                  <div
                    key={sentence.id}
                    className={`rounded-[18px] px-4 py-3 ${activeCard ? 'bg-step' : 'bg-soft'}`}
                  >
                    {editingId === sentence.id ? (
                      <div className="space-y-3">
                        <textarea
                          value={draftText}
                          onChange={(event) => setDraftText(event.target.value)}
                          rows={4}
                          className="w-full resize-y rounded-[18px] border border-line bg-card px-3 py-2 text-base leading-8 text-ink"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-full px-4 py-2 text-base font-semibold text-muted"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(sentence)}
                            className="rounded-full bg-action px-4 py-2 text-base font-bold text-on-action"
                          >
                            저장
                          </button>
                        </div>
                      </div>
                    ) : (
                      <SentenceSources sentenceId={sentence.id} evidenceIds={sentence.evidenceIds}>
                        <button
                          type="button"
                          onClick={() => {
                            onFocusRecord(null)
                            setActiveId(sentence.id)
                          }}
                          className="w-full text-left"
                        >
                          <p className="text-base leading-8 text-ink">
                            {text}
                            {edited ? (
                              <span className="nowrap-label ml-1 inline-flex rounded-full bg-point px-2 py-0.5 align-middle text-base font-semibold text-point-ink">
                                수정됨
                              </span>
                            ) : null}
                          </p>
                        </button>
                      </SentenceSources>
                    )}
                    {editingId === sentence.id ? null : (
                      <div className="mt-2 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => beginEdit(sentence)}
                          className="rounded-full px-3 py-1 text-base font-semibold text-accent"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(sentence.id)
                            if (activeId === sentence.id) setActiveId(null)
                          }}
                          className="rounded-full px-3 py-1 text-base font-semibold text-muted"
                        >
                          삭제
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          ))}
        </div>

        <div
          ref={listRef}
          className="sticky top-24 max-h-[calc(100vh-8rem)] space-y-3 overflow-y-auto rounded-[18px] bg-card p-4"
        >
          <h2 className="px-1 text-lg font-bold text-ink">선택한 기록</h2>
          <p className="px-1 text-base leading-7 text-muted">
            {focusRecordId
              ? '고른 출처 기록을 위에 강조했습니다.'
              : active
                ? '선택한 문장의 출처 기록을 위에 모았습니다.'
                : '왼쪽 문장을 누르면 출처 기록이 여기로 올라옵니다.'}
          </p>
          {records.map((record) => {
            const area = AREAS.find((item) => item.id === record.area)
            const hit = focusRecordId ? record.id === focusRecordId : evidenceOrder.has(record.id)
            return (
              <article
                key={record.id}
                ref={(node) => {
                  cardRefs.current[record.id] = node
                }}
                className={`space-y-2 rounded-[18px] p-4 ${hit ? 'bg-step' : 'bg-soft'}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-semibold">
                    {formatRecordDate(record.date, record.weekday)}
                  </span>
                  <span className="rounded-full bg-card px-2.5 py-0.5 text-sm text-muted">{record.type}</span>
                  {area ? (
                    <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${AREA_CLASS[area.id].tag}`}>
                      {area.label}
                    </span>
                  ) : null}
                </div>
                <p className="text-base font-semibold">{record.activity}</p>
                <p className="text-base leading-8 text-muted">{record.content}</p>
                {record.childWords ? (
                  <p className="rounded-[18px] bg-point px-3 py-2 text-base leading-8 text-point-ink">
                    아이의 말 “{record.childWords}”
                  </p>
                ) : null}
              </article>
            )
          })}
        </div>
      </div>

      <section className="space-y-3 rounded-[18px] bg-card p-6">
        <h2 className="text-lg font-bold text-ink">담임의 설명</h2>
        <textarea
          value={teacherNote}
          onChange={(event) => onTeacherNote(event.target.value)}
          rows={4}
          className="w-full resize-y rounded-[18px] border border-line bg-soft px-4 py-3 text-base leading-8 text-ink"
        />
      </section>

      <section className="space-y-4 rounded-[18px] bg-card p-6">
        <h2 className="text-lg font-bold text-ink">집에서 해 볼 활동</h2>
        <div className="space-y-4">
          {homeActivities.map((item, index) => (
            <div key={item.id} className="space-y-3 rounded-[18px] bg-soft p-4">
              <p className="text-base font-semibold text-muted">활동 {index + 1}</p>
              <label className="block space-y-1">
                <span className="text-base font-semibold">제목</span>
                <input
                  value={item.title}
                  onChange={(event) => onHomeActivity(item.id, { title: event.target.value })}
                  className="w-full rounded-[18px] border border-line bg-card px-4 py-2 text-base text-ink"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-base font-semibold">방법</span>
                <textarea
                  value={item.how}
                  onChange={(event) => onHomeActivity(item.id, { how: event.target.value })}
                  rows={3}
                  className="w-full resize-y rounded-[18px] border border-line bg-card px-4 py-2 text-base leading-8 text-ink"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-base font-semibold">학교에서 본 모습과의 연결</span>
                <textarea
                  value={item.why}
                  onChange={(event) => onHomeActivity(item.id, { why: event.target.value })}
                  rows={3}
                  className="w-full resize-y rounded-[18px] border border-line bg-card px-4 py-2 text-base leading-8 text-ink"
                />
              </label>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
