import { useEffect, useRef, useState } from 'react'
import { Compass } from 'lucide-react'
import { RECORDS, STUDENT } from '../data/mock.ts'
import {
  CONDITION_OPTIONS,
  SUPPORT_DIRECTION,
  directionFromCounsel,
  type ConditionKey,
  type Conditions,
} from '../data/mockS3.ts'
import { formatRecordDate } from '../lib/date.ts'
import { S3Sources } from './Sources.tsx'

type Props = {
  conditions: Conditions
  memo: string
  onCondition: (key: ConditionKey, value: string | null) => void
  onMemo: (value: string) => void
  focusRecordId: string | null
}

const KEYS: ConditionKey[] = ['time', 'people', 'place']

export default function DirectionStep({ conditions, memo, onCondition, onMemo, focusRecordId }: Props) {
  const [counselOpen, setCounselOpen] = useState(false)
  const [recordsOpen, setRecordsOpen] = useState(false)
  const recordRefs = useRef<Record<string, HTMLLIElement | null>>({})
  const counsel = directionFromCounsel()
  const related = RECORDS.filter((record) => SUPPORT_DIRECTION.recordIds.includes(record.id))

  useEffect(() => {
    if (!focusRecordId) return
    setRecordsOpen(true)
    const timer = window.setTimeout(() => {
      recordRefs.current[focusRecordId]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 200)
    return () => window.clearTimeout(timer)
  }, [focusRecordId])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink md:text-2xl">{STUDENT.name} 학생 지원 준비</h1>
        <p className="mt-1 text-base text-muted">상담에서 정한 방향을 확인하고, 지도할 수 있는 여건을 골라 주세요.</p>
      </div>

      <section className="rounded-[18px] bg-card p-6" aria-labelledby="s3-direction">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted">
          <Compass size={16} aria-hidden />
          상담에서 정한 지원 방향
        </p>
        <S3Sources id="direction" recordIds={SUPPORT_DIRECTION.recordIds} className="mt-2">
          <h2 id="s3-direction" className="text-xl font-bold text-ink">
            {SUPPORT_DIRECTION.text}
          </h2>
          <p className="mt-1 text-sm text-muted">{SUPPORT_DIRECTION.fromLabel}에서 불러왔습니다.</p>
        </S3Sources>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          <button
            type="button"
            aria-expanded={counselOpen}
            onClick={() => setCounselOpen((open) => !open)}
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-step-ink hover:bg-soft"
          >
            {counselOpen ? '상담 기록 접기' : '상담 기록 보기'}
          </button>
          <button
            type="button"
            aria-expanded={recordsOpen}
            onClick={() => setRecordsOpen((open) => !open)}
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-step-ink hover:bg-soft"
          >
            {recordsOpen ? '관련 관찰 기록 접기' : `관련 관찰 기록 ${related.length}건 보기`}
          </button>
        </div>

        {counselOpen ? (
          <dl className="mt-3 space-y-3 rounded-[18px] bg-soft px-5 py-4 text-base leading-7">
            <div>
              <dt className="text-sm text-muted">나눈 이야기 · {counsel.topic?.question}</dt>
              <dd>{counsel.topic?.discussed}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">학교에서 해 볼 일</dt>
              <dd>{counsel.schoolAction}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">가정에서 해 볼 일</dt>
              <dd>{counsel.homeAction}</dd>
            </div>
          </dl>
        ) : null}

        {recordsOpen ? (
          <ul className="mt-3 space-y-2">
            {related.map((record) => (
              <li
                key={record.id}
                ref={(node) => {
                  recordRefs.current[record.id] = node
                }}
                className={`rounded-[18px] bg-soft px-5 py-3 ${
                  focusRecordId === record.id ? 'outline outline-2 outline-accent' : ''
                }`}
              >
                <p className="text-sm text-muted">
                  {formatRecordDate(record.date, record.weekday)} · {record.activity}
                </p>
                <p className="text-base leading-7">{record.content}</p>
                {record.childWords ? (
                  <p className="mt-1 text-base leading-7 text-point-ink">“{record.childWords}”</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="rounded-[18px] bg-card p-6" aria-labelledby="s3-conditions">
        <h2 id="s3-conditions" className="text-lg font-bold text-ink">
          지도 여건
        </h2>
        <p className="mt-1 text-sm text-muted">고르지 않은 여건은 '교사가 정할 사항'으로 남습니다.</p>
        <div className="mt-5 space-y-4">
          {KEYS.map((key) => (
            <div key={key} className="flex items-center gap-4" role="group" aria-label={CONDITION_OPTIONS[key].label}>
              <span className="w-12 shrink-0 text-base font-semibold">{CONDITION_OPTIONS[key].label}</span>
              <div className="flex flex-wrap gap-2">
                {CONDITION_OPTIONS[key].options.map((option) => {
                  const on = conditions[key] === option
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onCondition(key, on ? null : option)}
                      className={`rounded-full border px-4 py-1.5 text-base ${
                        on ? 'border-step bg-step font-semibold text-step-ink' : 'border-line bg-card text-ink hover:bg-soft'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <label className="flex items-start gap-4">
            <span className="w-12 shrink-0 pt-2 text-base font-semibold">메모</span>
            <input
              value={memo}
              maxLength={80}
              onChange={(event) => onMemo(event.target.value)}
              placeholder="예: 화·목 아침이 비어 있음"
              className="w-full max-w-xl rounded-[14px] border border-line bg-card px-4 py-2 text-base placeholder:text-placeholder focus:outline-2 focus:outline-accent"
            />
          </label>
        </div>
      </section>
    </div>
  )
}
