import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RECORDS, STUDENT } from '../data/mock.ts'
import type { AreaId } from '../data/mock.ts'
import {
  AI_COLUMN,
  COLUMN_LABELS,
  COLUMN_ORDER,
  SUPPORT_DIRECTION,
  composeSupportItems,
  conditionsKey,
  type Column,
  type ConditionKey,
  type ParentLine,
  type PrepItem,
} from '../data/mockS3.ts'
import { logS3Add, logS3Confirmed, logS3Delete, logS3Edit, logS3Move } from '../lib/logS3.ts'
import DirectionStep from '../s3/DirectionStep.tsx'
import PrepStep from '../s3/PrepStep.tsx'
import SortStep, { openFields } from '../s3/SortStep.tsx'
import { loadS3State, saveS3State, type S3Item, type S3State, type S3Step } from '../s3/state.ts'
import { SourcePreview } from '../teacher/SourceTags.tsx'
import { SourceUiProvider } from '../teacher/sourceUi.tsx'
import TeacherChrome from '../teacher/TeacherChrome.tsx'

const S3_STEPS = [
  { id: 1, label: '지원 방향과 여건' },
  { id: 2, label: '준비 목록 다듬기' },
  { id: 3, label: '지원 나누기' },
] as const

const ALL_RECORD_IDS = RECORDS.map((record) => record.id)
const AREA_BY_ID: Record<string, AreaId> = Object.fromEntries(RECORDS.map((record) => [record.id, record.area]))

/** 여건이 바뀌어 다시 만들 때, 교사가 손댄 항목·추가한 항목·삭제 표시는 그대로 둡니다. */
function regenerate(state: S3State): S3Item[] {
  const fresh = composeSupportItems(state.conditions)
  const previous = new Map(state.items.map((item) => [item.id, item]))
  const merged: S3Item[] = fresh.map((item) => {
    const old = previous.get(item.id)
    if (!old) return { ...item, edited: false, added: false, deleted: false, moved: false }
    if (old.edited) return old
    return { ...item, edited: false, added: false, deleted: old.deleted, moved: old.moved, column: old.moved ? old.column : item.column }
  })
  return [...merged, ...state.items.filter((item) => item.added)]
}

export default function S3TeacherPage() {
  const [state, setState] = useState<S3State>(loadS3State)
  const [generating, setGenerating] = useState(false)
  const [focusRecordId, setFocusRecordId] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const { step, conditions, memo, items, generatedKey, done } = state
  const draftReady = generatedKey !== null
  const upToDate = generatedKey === conditionsKey(conditions)

  useEffect(() => saveS3State(state), [state])
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }, [])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step, done])

  function patch(next: Partial<S3State>) {
    setState((current) => ({ ...current, ...next }))
  }

  function goStep(next: S3Step) {
    if (next !== 1 && !draftReady) return
    if (next !== 1) setFocusRecordId(null)
    patch({ step: next, done: false })
  }

  function setCondition(key: ConditionKey, value: string | null) {
    setState((current) => ({ ...current, conditions: { ...current.conditions, [key]: value } }))
  }

  function makeList() {
    if (generating) return
    if (upToDate) {
      goStep(2)
      return
    }
    setGenerating(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setGenerating(false)
      setState((current) => ({
        ...current,
        items: regenerate(current),
        generatedKey: conditionsKey(current.conditions),
        step: 2,
        done: false,
      }))
    }, 1500)
  }

  function updateItem(id: string, update: (item: S3Item) => S3Item) {
    setState((current) => ({ ...current, items: current.items.map((item) => (item.id === id ? update(item) : item)) }))
  }

  function editItem(id: string, fields: Partial<Pick<PrepItem, 'text' | 'when' | 'how' | 'material'>> | Partial<Pick<ParentLine, 'text' | 'label'>>) {
    const target = items.find((item) => item.id === id)
    if (!target) return
    const changed = Object.entries(fields).some(([key, value]) => (target as unknown as Record<string, unknown>)[key] !== value)
    if (!changed) return
    if (!target.added) logS3Edit()
    updateItem(id, (item) => {
      const next = { ...item, ...fields, edited: true } as S3Item
      if (next.kind === 'prep' && !next.moved) {
        next.column = openFields(next).length > 0 ? 'more' : (AI_COLUMN[next.id] ?? 'now')
      }
      return next
    })
  }

  function setDeleted(id: string, deleted: boolean) {
    if (deleted) logS3Delete()
    updateItem(id, (item) => ({ ...item, deleted }))
  }

  function addItem(item: PrepItem | ParentLine) {
    logS3Add()
    setState((current) => ({
      ...current,
      items: [...current.items, { ...item, edited: false, added: true, deleted: false, moved: false }],
    }))
  }

  function moveItem(id: string, column: Column) {
    const target = items.find((item) => item.id === id)
    if (!target || target.column === column) return
    logS3Move()
    updateItem(id, (item) => ({ ...item, column, moved: true }))
  }

  const live = useMemo(() => items.filter((item) => !item.deleted), [items])

  function confirm() {
    if (live.length === 0) return
    logS3Confirmed()
    patch({ done: true })
  }

  const footer = done ? null : step === 1 ? (
    <Footer>
      <p className="text-base text-muted">
        {draftReady && !upToDate
          ? '여건이 바뀌었습니다. 고치지 않은 항목만 새 여건으로 다시 만듭니다.'
          : [conditions.time, conditions.people, conditions.place].some(Boolean)
            ? `지도 여건: ${[conditions.time, conditions.people, conditions.place].filter(Boolean).join(' · ')}`
            : '지도 여건을 고르지 않아도 만들 수 있습니다.'}
      </p>
      <Primary onClick={makeList} disabled={generating}>
        {generating ? '준비 목록 만드는 중…' : upToDate ? '다음: 준비 목록' : draftReady ? '준비 목록 다시 만들기' : 'AI 준비 목록 만들기'}
      </Primary>
    </Footer>
  ) : step === 2 ? (
    <Footer>
      <Secondary onClick={() => goStep(1)}>이전 (지원 방향과 여건)</Secondary>
      <Primary onClick={() => goStep(3)}>다음: 지원 나누기</Primary>
    </Footer>
  ) : (
    <Footer>
      <Secondary onClick={() => goStep(2)}>이전 (준비 목록 다듬기)</Secondary>
      <div className="flex items-center gap-4">
        {live.length === 0 ? <p className="text-base text-muted">남은 항목이 없습니다.</p> : null}
        <Primary onClick={confirm} disabled={live.length === 0}>
          준비 확정
        </Primary>
      </div>
    </Footer>
  )

  return (
    <TeacherChrome step={step} draftReady={draftReady && !generating} onStep={(next) => goStep(next as S3Step)} steps={S3_STEPS} footer={footer}>
      <SourceUiProvider
        selectedIds={ALL_RECORD_IDS}
        areaById={AREA_BY_ID}
        onCompare={(recordId) => {
          setFocusRecordId(recordId)
          patch({ step: 1, done: false })
        }}
      >
        <SourcePreview />
        {generating ? (
          <p className="py-24 text-center text-xl font-semibold text-ink" role="status">
            준비 목록 만드는 중…
          </p>
        ) : done ? (
          <DoneView items={live} onBack={() => patch({ done: false, step: 3 })} />
        ) : step === 1 ? (
          <DirectionStep
            conditions={conditions}
            memo={memo}
            onCondition={setCondition}
            onMemo={(value) => patch({ memo: value })}
            focusRecordId={focusRecordId}
          />
        ) : step === 2 ? (
          <PrepStep
            items={items}
            conditions={conditions}
            memo={memo}
            onEdit={editItem}
            onDelete={(id) => setDeleted(id, true)}
            onRestore={(id) => setDeleted(id, false)}
            onAddPrep={(fields) =>
              addItem({
                id: `u${Date.now()}`,
                kind: 'prep',
                recordIds: [],
                ...fields,
                column: fields.when && fields.how && fields.material ? 'now' : 'more',
              })
            }
            onAddParent={(fields) => addItem({ id: `u${Date.now()}`, kind: 'parent', recordIds: [], column: 'consult', ...fields })}
            onConditions={() => goStep(1)}
          />
        ) : (
          <SortStep items={items} onMove={moveItem} />
        )}
      </SourceUiProvider>
    </TeacherChrome>
  )
}

function DoneView({ items, onBack }: { items: S3Item[]; onBack: () => void }) {
  return (
    <section className="rounded-[18px] bg-card p-8">
      <h1 className="text-2xl font-bold text-ink">준비를 확정했습니다</h1>
      <p className="mt-1 text-base text-muted">
        {STUDENT.name} 학생 · {SUPPORT_DIRECTION.text}
      </p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {COLUMN_ORDER.map((column) => {
          const list = items.filter((item) => item.column === column)
          return (
            <div key={column} className="rounded-[18px] bg-soft p-4">
              <h2 className="text-base font-bold">
                {COLUMN_LABELS[column].title} <span className="text-muted">{list.length}</span>
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-6">
                {list.map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={onBack} className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft">
          다시 고치기
        </button>
        <Link to="/" className="rounded-full bg-action px-6 py-2.5 text-base font-bold text-on-action">
          처음으로
        </Link>
      </div>
    </section>
  )
}

function Footer({ children }: { children: ReactNode }) {
  return (
    <footer
      className="fixed bottom-0 z-40 flex items-center justify-between gap-4 border-t border-paper bg-card px-8 py-4"
      style={{ width: 'min(1280px, 100%)', left: '50%', transform: 'translateX(-50%)' }}
    >
      {children}
    </footer>
  )
}

function Primary({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-full bg-action px-6 py-3 text-base font-bold text-on-action disabled:opacity-50"
    >
      {children}
    </button>
  )
}

function Secondary({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft">
      {children}
    </button>
  )
}
