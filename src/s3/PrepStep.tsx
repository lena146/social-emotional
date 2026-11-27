import { useState } from 'react'
import { STUDENT } from '../data/mock.ts'
import type { Conditions, ParentLine, PrepItem } from '../data/mockS3.ts'
import type { S3Item } from './state.ts'
import { S3Sources } from './Sources.tsx'

export const UNDECIDED = '교사가 정할 사항'

type PrepFields = Pick<PrepItem, 'text' | 'when' | 'how' | 'material'>
type ParentFields = Pick<ParentLine, 'text' | 'label'>

type Props = {
  items: S3Item[]
  conditions: Conditions
  memo: string
  onEdit: (id: string, patch: Partial<PrepFields> | Partial<ParentFields>) => void
  onDelete: (id: string) => void
  onRestore: (id: string) => void
  onAddPrep: (fields: PrepFields) => void
  onAddParent: (fields: ParentFields) => void
  onConditions: () => void
}

export default function PrepStep(props: Props) {
  const { items, conditions, memo, onConditions } = props
  const prep = items.filter((item): item is S3Item & PrepItem => item.kind === 'prep')
  const parent = items.filter((item): item is S3Item & ParentLine => item.kind === 'parent')
  const conditionLine = [conditions.time, conditions.people, conditions.place].map((value) => value ?? UNDECIDED)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink md:text-2xl">준비 목록과 학부모에게 전할 문장</h1>
        <p className="mt-1 text-base text-muted">AI가 만든 초안입니다. 출처를 확인하고 고치거나 지워 주세요.</p>
        <p className="mt-3 text-sm text-muted">
          지도 여건: {conditionLine.join(' · ')}
          {memo.trim() ? ` · 메모 "${memo.trim()}"` : ''}
          <button type="button" onClick={onConditions} className="ml-2 font-semibold text-step-ink underline">
            바꾸기
          </button>
        </p>
      </div>

      <Section title="준비 목록" note="교사용 메모입니다. 학부모에게 보이지 않습니다.">
        {prep.filter((item) => !item.deleted).map((item, index) => (
          <PrepCard key={item.id} index={index + 1} item={item} {...props} />
        ))}
        <Deleted items={prep.filter((item) => item.deleted)} onRestore={props.onRestore} />
        <AddPrep onAdd={props.onAddPrep} />
      </Section>

      <Section title={`학부모에게 전할 설명·질문`} note={`${STUDENT.name} 학부모에게 이 문장 그대로 전합니다.`}>
        {parent.filter((item) => !item.deleted).map((item) => (
          <ParentCard key={item.id} item={item} {...props} />
        ))}
        <Deleted items={parent.filter((item) => item.deleted)} onRestore={props.onRestore} />
        <AddParent onAdd={props.onAddParent} />
      </Section>
    </div>
  )
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] bg-card p-6">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="text-sm text-muted">{note}</p>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  )
}

function Value({ value }: { value: string | null }) {
  return value ? <span>{value}</span> : <span className="font-semibold text-step-ink">{UNDECIDED}</span>
}

function CardActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" onClick={onEdit} className="rounded-full px-3 py-1 text-sm font-semibold text-muted hover:bg-card">
        고치기
      </button>
      <button type="button" onClick={onDelete} className="rounded-full px-3 py-1 text-sm font-semibold text-muted hover:bg-card">
        삭제
      </button>
    </div>
  )
}

function PrepCard({ index, item, onEdit, onDelete }: { index: number; item: S3Item & PrepItem } & Props) {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <PrepForm
        initial={item}
        submitLabel="저장"
        onCancel={() => setEditing(false)}
        onSubmit={(fields) => {
          onEdit(item.id, fields)
          setEditing(false)
        }}
      />
    )
  }
  return (
    <S3Sources id={item.id} recordIds={item.recordIds} className="rounded-[18px] bg-soft px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-base font-semibold leading-7">
          <span className="mr-2 text-muted">{index}</span>
          {item.text}
        </p>
        <CardActions onEdit={() => setEditing(true)} onDelete={() => onDelete(item.id)} />
      </div>
      <dl className="mt-2 grid grid-cols-[3rem_1fr] gap-x-2 text-sm leading-6 text-muted">
        <dt>시간</dt>
        <dd className="text-ink">
          <Value value={item.when} />
        </dd>
        <dt>방법</dt>
        <dd className="text-ink">
          <Value value={item.how} />
        </dd>
        <dt>자료</dt>
        <dd className="text-ink">
          <Value value={item.material} />
        </dd>
      </dl>
    </S3Sources>
  )
}

function ParentCard({ item, onEdit, onDelete }: { item: S3Item & ParentLine } & Props) {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <ParentForm
        initial={item}
        submitLabel="저장"
        onCancel={() => setEditing(false)}
        onSubmit={(fields) => {
          onEdit(item.id, fields)
          setEditing(false)
        }}
      />
    )
  }
  return (
    <S3Sources id={item.id} recordIds={item.recordIds} className="rounded-[18px] bg-soft px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-base leading-7">
          <span className="mr-2 text-sm font-semibold text-muted">{item.label}</span>
          {item.text}
        </p>
        <CardActions onEdit={() => setEditing(true)} onDelete={() => onDelete(item.id)} />
      </div>
    </S3Sources>
  )
}

function Deleted({ items, onRestore }: { items: S3Item[]; onRestore: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  if (items.length === 0) return null
  return (
    <div className="text-sm text-muted">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="font-semibold hover:underline">
        삭제한 항목 {items.length}개 {open ? '접기' : '보기'}
      </button>
      {open ? (
        <ul className="mt-2 space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[14px] border border-dashed border-line px-4 py-2">
              <span className="line-through">{item.text}</span>
              <button type="button" onClick={() => onRestore(item.id)} className="shrink-0 font-semibold text-step-ink">
                되돌리기
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

const inputClass =
  'w-full rounded-[14px] border border-line bg-card px-3 py-2 text-base placeholder:text-placeholder focus:outline-2 focus:outline-accent'

function clean(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function FormButtons({ canSubmit, submitLabel, onCancel }: { canSubmit: boolean; submitLabel: string; onCancel: () => void }) {
  return (
    <div className="flex justify-end gap-2">
      <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-base font-semibold text-muted hover:bg-card">
        취소
      </button>
      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-full bg-action px-5 py-2 text-base font-bold text-on-action disabled:opacity-50"
      >
        {submitLabel}
      </button>
    </div>
  )
}

function PrepForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: PrepFields
  submitLabel: string
  onSubmit: (fields: PrepFields) => void
  onCancel: () => void
}) {
  const [text, setText] = useState(initial?.text ?? '')
  const [when, setWhen] = useState(initial?.when ?? '')
  const [how, setHow] = useState(initial?.how ?? '')
  const [material, setMaterial] = useState(initial?.material ?? '')
  const canSubmit = text.trim().length > 0
  return (
    <form
      className="space-y-3 rounded-[18px] border border-accent bg-soft px-5 py-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSubmit) return
        onSubmit({ text: text.trim(), when: clean(when), how: clean(how), material: clean(material) })
      }}
    >
      <label className="block text-sm text-muted">
        지도할 내용
        <input autoFocus value={text} onChange={(event) => setText(event.target.value)} className={`mt-1 ${inputClass}`} />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['시간', when, setWhen],
          ['방법', how, setHow],
          ['자료', material, setMaterial],
        ].map(([label, value, set]) => (
          <label key={label as string} className="block text-sm text-muted">
            {label as string}
            <input
              value={value as string}
              placeholder={UNDECIDED}
              onChange={(event) => (set as (v: string) => void)(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
          </label>
        ))}
      </div>
      <FormButtons canSubmit={canSubmit} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

function ParentForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ParentFields
  submitLabel: string
  onSubmit: (fields: ParentFields) => void
  onCancel: () => void
}) {
  const [text, setText] = useState(initial?.text ?? '')
  const [label, setLabel] = useState<ParentLine['label']>(initial?.label ?? '질문')
  const canSubmit = text.trim().length > 0
  return (
    <form
      className="space-y-3 rounded-[18px] border border-accent bg-soft px-5 py-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSubmit) return
        onSubmit({ text: text.trim(), label })
      }}
    >
      <div className="flex gap-2" role="radiogroup" aria-label="문장 종류">
        {(['설명', '질문'] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={label === option}
            onClick={() => setLabel(option)}
            className={`rounded-full border px-3 py-1 text-sm ${
              label === option ? 'border-step bg-step font-semibold text-step-ink' : 'border-line bg-card text-muted'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <textarea
        autoFocus
        rows={2}
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="학부모에게 전할 문장"
        className={inputClass}
      />
      <FormButtons canSubmit={canSubmit} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

function AddPrep({ onAdd }: { onAdd: (fields: PrepFields) => void }) {
  const [open, setOpen] = useState(false)
  if (open) {
    return (
      <PrepForm
        submitLabel="추가"
        onCancel={() => setOpen(false)}
        onSubmit={(fields) => {
          onAdd(fields)
          setOpen(false)
        }}
      />
    )
  }
  return (
    <button type="button" onClick={() => setOpen(true)} className="rounded-full px-4 py-2 text-base font-semibold text-step-ink hover:bg-soft">
      + 항목 직접 추가
    </button>
  )
}

function AddParent({ onAdd }: { onAdd: (fields: ParentFields) => void }) {
  const [open, setOpen] = useState(false)
  if (open) {
    return (
      <ParentForm
        submitLabel="추가"
        onCancel={() => setOpen(false)}
        onSubmit={(fields) => {
          onAdd(fields)
          setOpen(false)
        }}
      />
    )
  }
  return (
    <button type="button" onClick={() => setOpen(true)} className="rounded-full px-4 py-2 text-base font-semibold text-step-ink hover:bg-soft">
      + 문장 직접 추가
    </button>
  )
}
