import { useState } from 'react'
import { COLUMN_LABELS, COLUMN_ORDER, type Column } from '../data/mockS3.ts'
import type { S3Item } from './state.ts'
import { UNDECIDED } from './PrepStep.tsx'

type Props = {
  items: S3Item[]
  onMove: (id: string, column: Column) => void
}

export function openFields(item: S3Item): string[] {
  if (item.kind !== 'prep') return []
  const open: string[] = []
  if (!item.when) open.push('시간')
  if (!item.how) open.push('방법')
  if (!item.material) open.push('자료')
  return open
}

export default function SortStep({ items, onMove }: Props) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<Column | null>(null)
  const live = items.filter((item) => !item.deleted)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink md:text-2xl">지금 시작할 지원과 더 준비할 조건</h1>
        <p className="mt-1 text-base text-muted">AI가 나눈 칸입니다. 맞지 않는 항목은 끌어다 놓거나 「옮기기」로 바꿔 주세요.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMN_ORDER.map((column) => {
          const inColumn = live.filter((item) => item.column === column)
          return (
            <section
              key={column}
              aria-labelledby={`s3-col-${column}`}
              onDragOver={(event) => {
                if (!dragId) return
                event.preventDefault()
                setOverColumn(column)
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverColumn(null)
              }}
              onDrop={(event) => {
                event.preventDefault()
                if (dragId) onMove(dragId, column)
                setDragId(null)
                setOverColumn(null)
              }}
              className={`flex flex-col rounded-[18px] bg-card p-4 lg:min-h-[420px] ${
                overColumn === column ? 'outline outline-2 outline-accent' : ''
              }`}
            >
              <h2 id={`s3-col-${column}`} className="px-1 text-lg font-bold text-ink">
                {COLUMN_LABELS[column].title} <span className="text-base font-semibold text-muted">{inColumn.length}</span>
              </h2>
              <p className="px-1 text-sm text-muted">{COLUMN_LABELS[column].hint}</p>
              <ul className="mt-3 flex-1 space-y-2">
                {inColumn.map((item) => (
                  <SortCard
                    key={item.id}
                    item={item}
                    dragging={dragId === item.id}
                    onDragStart={() => setDragId(item.id)}
                    onDragEnd={() => {
                      setDragId(null)
                      setOverColumn(null)
                    }}
                    onMove={onMove}
                  />
                ))}
                {inColumn.length === 0 ? (
                  <li className="rounded-[14px] border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                    여기로 옮길 수 있습니다
                  </li>
                ) : null}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function SortCard({
  item,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
}: {
  item: S3Item
  dragging: boolean
  onDragStart: () => void
  onDragEnd: () => void
  onMove: (id: string, column: Column) => void
}) {
  const open = openFields(item)
  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', item.id)
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      className={`cursor-grab rounded-[14px] bg-soft px-4 py-3 ${dragging ? 'opacity-40' : ''}`}
    >
      <p className="text-[15px] leading-6">
        {item.kind === 'parent' ? <span className="mr-1.5 text-sm font-semibold text-muted">{item.label}</span> : null}
        {item.text}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="min-w-0 flex-1 text-[13px] text-muted">
          {open.length > 0 ? (
            <span className="font-semibold text-step-ink">
              {UNDECIDED}: {open.join(', ')}
            </span>
          ) : item.kind === 'parent' ? (
            '학부모에게 전할 문장'
          ) : (
            item.when
          )}
        </span>
        <label className="shrink-0">
          <span className="sr-only">칸 옮기기</span>
          <select
            value=""
            onChange={(event) => {
              const next = event.target.value as Column
              if (next) onMove(item.id, next)
            }}
            className="w-[88px] rounded-full border border-line bg-card px-2 py-0.5 text-[13px] text-muted focus:outline-2 focus:outline-accent"
          >
            <option value="">옮기기</option>
            {COLUMN_ORDER.filter((column) => column !== item.column).map((column) => (
              <option key={column} value={column}>
                → {COLUMN_LABELS[column].title}
              </option>
            ))}
          </select>
        </label>
      </div>
    </li>
  )
}
