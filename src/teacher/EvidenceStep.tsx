import { useState, type ReactNode } from 'react'
import { RECORDS, SECTION_LABELS, visibleSentences } from '../data/mock.ts'
import type { DraftSentence, HomeActivity, SectionId, SelRecord } from '../data/mock.ts'
import { formatRecordDate } from '../lib/date.ts'
import { SentenceSources } from './SourceTags.tsx'

const SECTION_ORDER = Object.keys(SECTION_LABELS) as SectionId[]

type Props = {
  selectedIds: string[]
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

  const visible = visibleSentences(selectedIds)
  const active = visible.find((sentence) => sentence.id === activeId) ?? null

  // 오른쪽에는 지금 고른 문장(또는 출처 미리보기에서 고른 기록)의 출처 기록만 보여 줍니다.
  const sourceIds = focusRecordId ? [focusRecordId] : (active?.evidenceIds ?? [])
  const sourceRecords = sourceIds
    .map((id) => RECORDS.find((record) => record.id === id))
    .filter((record): record is SelRecord => Boolean(record))

  const grouped = SECTION_ORDER.map((id) => ({
    id,
    label: SECTION_LABELS[id],
    items: visible.filter((sentence) => sentence.section === id),
  })).filter((section) => section.items.length > 0)

  function selectSentence(id: string) {
    onFocusRecord(null)
    setActiveId(id)
  }

  function beginEdit(sentence: DraftSentence) {
    setEditingId(sentence.id)
    setDraftText(sentenceText[sentence.id] ?? sentence.text)
    selectSentence(sentence.id)
  }

  function saveEdit(sentence: DraftSentence) {
    const next = draftText.trim()
    if (!next) return
    onSentenceText(sentence.id, next)
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {focusRecordId && sourceRecords.length > 0 ? (
            <section aria-label="출처 기록" className="space-y-3 rounded-[18px] bg-card p-5 lg:hidden">
              <h2 className="text-lg font-bold text-ink">출처 기록</h2>
              <SourceList records={sourceRecords} picked={picked} />
            </section>
          ) : null}
          {grouped.map((section) => (
            <section key={section.id} className="space-y-2 rounded-[18px] bg-card p-5">
              <h2 className="px-3 text-lg font-bold text-ink">{section.label}</h2>
              {section.items.map((sentence) => {
                const text = sentenceText[sentence.id] ?? sentence.text
                const isActive = sentence.id === activeId && !focusRecordId

                if (deleted.has(sentence.id)) {
                  return (
                    <div
                      key={sentence.id}
                      className="flex items-center justify-between gap-3 rounded-[18px] px-3 py-2 text-base text-muted"
                    >
                      <span>삭제한 문장 · 학부모에게 보이지 않습니다.</span>
                      <button
                        type="button"
                        onClick={() => onRestore(sentence.id)}
                        className="rounded-full px-3 py-1 font-semibold text-step-ink hover:bg-step"
                      >
                        되돌리기
                      </button>
                    </div>
                  )
                }

                if (editingId === sentence.id) {
                  return (
                    <div key={sentence.id} className="space-y-3 rounded-[18px] bg-step px-3 py-3">
                      <textarea
                        value={draftText}
                        autoFocus
                        aria-label="문장 고치기"
                        onChange={(event) => setDraftText(event.target.value)}
                        rows={3}
                        className="w-full resize-y rounded-[12px] border border-line bg-card px-3 py-2 text-base leading-8 text-ink"
                      />
                      <div className="flex items-center justify-end gap-2">
                        {draftText.trim() ? null : <span className="mr-auto text-sm text-muted">문장을 입력해 주세요.</span>}
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full px-4 py-1.5 text-base font-semibold text-muted hover:bg-card"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          disabled={!draftText.trim()}
                          onClick={() => saveEdit(sentence)}
                          className="rounded-full bg-action px-4 py-1.5 text-base font-bold text-on-action disabled:opacity-50"
                        >
                          저장
                        </button>
                      </div>
                    </div>
                  )
                }

                return (
                  <div
                    key={sentence.id}
                    className={`rounded-[18px] px-3 py-2 ${isActive ? 'bg-step' : 'hover:bg-soft'}`}
                  >
                    <SentenceSources sentenceId={sentence.id} evidenceIds={sentence.evidenceIds}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => selectSentence(sentence.id)}
                        className="w-full rounded-[12px] text-left"
                      >
                        <span className="text-base leading-8 text-ink">{text}</span>
                        {text !== sentence.text ? <span className="ml-2 text-sm text-muted">(수정함)</span> : null}
                      </button>
                    </SentenceSources>
                    {isActive ? (
                      <div className="mt-2 flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => beginEdit(sentence)}
                          className="rounded-full px-3 py-1 text-base font-semibold text-step-ink hover:bg-card"
                        >
                          고치기
                        </button>
                        {text !== sentence.text ? (
                          <button
                            type="button"
                            onClick={() => onSentenceText(sentence.id, sentence.text)}
                            className="rounded-full px-3 py-1 text-base font-semibold text-muted hover:bg-card"
                          >
                            초안으로
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(sentence.id)
                            setActiveId(null)
                          }}
                          className="rounded-full px-3 py-1 text-base font-semibold text-muted hover:bg-card"
                        >
                          삭제
                        </button>
                      </div>
                    ) : null}
                    {/* 좁은 화면에서는 오른쪽 칸 대신 문장 바로 아래에 출처 기록을 엽니다. */}
                    {isActive && sourceRecords.length > 0 ? (
                      <div className="mt-2 space-y-2 lg:hidden">
                        <SourceList records={sourceRecords} picked={picked} />
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </section>
          ))}
          {grouped.length === 0 ? (
            <p className="rounded-[18px] bg-card px-6 py-10 text-center text-base text-muted">
              선택한 기록으로 만들 문장이 없습니다.
            </p>
          ) : null}
        </div>

        <aside
          aria-label="출처 기록"
          aria-live="polite"
          className="sticky top-[200px] hidden max-h-[calc(100vh-220px)] space-y-3 overflow-y-auto rounded-[18px] bg-card p-5 lg:block"
        >
          <h2 className="text-lg font-bold text-ink">출처 기록</h2>
          {sourceRecords.length === 0 ? (
            <p className="text-base text-muted">왼쪽 문장을 누르면 여기에 열립니다.</p>
          ) : (
            <SourceList records={sourceRecords} picked={picked} />
          )}
        </aside>
      </div>

      <section className="space-y-3 rounded-[18px] bg-card p-5 md:p-6">
        <h2 className="text-lg font-bold text-ink">담임의 설명</h2>
        <textarea
          value={teacherNote}
          aria-label="담임의 설명"
          onChange={(event) => onTeacherNote(event.target.value)}
          rows={4}
          className="w-full resize-y rounded-[12px] border border-line bg-soft px-4 py-3 text-base leading-8 text-ink"
        />
      </section>

      <section className="space-y-2 rounded-[18px] bg-card p-5 md:p-6">
        <h2 className="text-lg font-bold text-ink">집에서 해 볼 활동</h2>
        {homeActivities.map((item) => (
          <HomeActivityRow key={item.id} item={item} onChange={(patch) => onHomeActivity(item.id, patch)} />
        ))}
      </section>
    </div>
  )
}

function HomeActivityRow({
  item,
  onChange,
}: {
  item: HomeActivity
  onChange: (patch: Partial<Pick<HomeActivity, 'title' | 'how' | 'why'>>) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`rounded-[18px] ${open ? 'bg-soft p-4' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-base ${open ? 'font-semibold' : ''} ${open ? '' : 'px-3'}`}>{item.title || '(제목 없음)'}</p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="rounded-full px-3 py-1 text-base font-semibold text-step-ink hover:bg-step"
        >
          {open ? '닫기' : '고치기'}
        </button>
      </div>
      {open ? (
        <div className="mt-3 space-y-3">
          <Field label="제목">
            <input
              value={item.title}
              onChange={(event) => onChange({ title: event.target.value })}
              className="w-full rounded-[12px] border border-line bg-card px-4 py-2 text-base text-ink"
            />
          </Field>
          <Field label="방법">
            <textarea
              value={item.how}
              onChange={(event) => onChange({ how: event.target.value })}
              rows={3}
              className="w-full resize-y rounded-[12px] border border-line bg-card px-4 py-2 text-base leading-8 text-ink"
            />
          </Field>
          <Field label="학교에서 본 모습과의 연결">
            <textarea
              value={item.why}
              onChange={(event) => onChange({ why: event.target.value })}
              rows={2}
              className="w-full resize-y rounded-[12px] border border-line bg-card px-4 py-2 text-base leading-8 text-ink"
            />
          </Field>
        </div>
      ) : null}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-muted">{label}</span>
      {children}
    </label>
  )
}

function SourceList({ records, picked }: { records: SelRecord[]; picked: Set<string> }) {
  return (
    <>
      {records.map((record) => (
        <article key={record.id} className="space-y-1 rounded-[18px] bg-soft p-4">
          <p className="text-sm text-muted">
            {formatRecordDate(record.date, record.weekday)} · {record.type}
            {picked.has(record.id) ? '' : ' · 선택하지 않은 기록'}
          </p>
          <p className="text-base font-semibold">{record.activity}</p>
          <p className="text-base leading-7 text-ink">{record.content}</p>
          {record.childWords ? <p className="text-base leading-7 text-point-ink">아이의 말 “{record.childWords}”</p> : null}
        </article>
      ))}
    </>
  )
}
