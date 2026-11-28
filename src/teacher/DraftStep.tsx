import { useState } from 'react'
import { PERIOD, RECORDS, RECORD_DAYS } from '../data/mock.ts'
import type { AreaId, DraftSentence } from '../data/mock.ts'
import { ActivitySheet, Card, Character } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AREA_DOT, AREA_ORDER, AreaHead, CheckIcon, SentenceRow, SMALL_PRIMARY, SMALL_SECONDARY, StatusBadge } from './parts.tsx'
import { AREA_V4, EXPRESSION_CHECK, JOURNEY_V4, MAP_NOTE, STRENGTH_V4, SUMMARY_V4 } from './v04.ts'

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

export type SummaryDraft = { head: string; points: string[] }

/** 표현 점검 상태: 확인 전 · 제안으로 바꿈 · 직접 고침 · 리포트에서 뺌. */
export type ExprState = { state: 'pending' | 'replaced' | 'edited' | 'removed'; text?: string }

type Props = {
  /** 고른 기록으로 보이는 문장(고친 글 반영). */
  sentences: DraftSentence[]
  selectedIds: string[]
  appliedIds: string[]
  /** 문장 → 지금 붙어 있는 출처 기록 */
  sourcesOf: (sentenceId: string) => string[]
  onApply: (id: string) => void
  /** [수정 ›] · 출처 칩: 출처 확인 화면에서 그 문장을 엽니다. */
  onEdit: (id: string) => void
  summary: SummaryDraft
  onSummary: (next: SummaryDraft) => void
  teacherNote: string
  onTeacherNote: (text: string) => void
  expr: ExprState
  onExprReplace: () => void
  onExprEdit: (text: string) => void
  onExprRemove: () => void
  onExprRestore: () => void
}

export function areaOf(sentence: DraftSentence): AreaId | null {
  const area = sentence.section.replace('area-', '')
  return (AREA_ORDER as string[]).includes(area) ? (area as AreaId) : null
}

/** 1-2 리포트 초안: 한 달 요약 + 영역별 주요 내용 + 담임 한마디 + 기록 지도 + 기록에서 보인 특별한 점. */
export default function DraftStep({
  sentences,
  selectedIds,
  appliedIds,
  sourcesOf,
  onApply,
  onEdit,
  summary,
  onSummary,
  teacherNote,
  onTeacherNote,
  expr,
  onExprReplace,
  onExprEdit,
  onExprRemove,
  onExprRestore,
}: Props) {
  const applied = new Set(appliedIds)
  const areaSentences = sentences.filter((sentence) => areaOf(sentence))
  const areasShown = AREA_ORDER.filter((area) => areaSentences.some((sentence) => areaOf(sentence) === area))
  const doneAreas = areasShown.filter((area) =>
    areaSentences.filter((sentence) => areaOf(sentence) === area).every((sentence) => applied.has(sentence.id)),
  )
  const selected = new Set(selectedIds)

  return (
    <div className="flex flex-col gap-5">
      <SummaryCard summary={summary} onSummary={onSummary} />

      <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">영역별 주요 내용</h2>
        <span className="text-[14px] text-muted">
          영역 한 줄 · 핵심 기록 · 문장과 출처 · {doneAreas.length} / {areasShown.length} 확인함
        </span>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {areasShown.map((area) => {
          const list = areaSentences.filter((sentence) => areaOf(sentence) === area)
          const done = list.every((sentence) => applied.has(sentence.id))
          const count = RECORDS.filter((record) => record.area === area && selected.has(record.id)).length
          const info = AREA_V4[area]
          return (
            <section key={area} aria-label={AREA_NAME[area]} className="rounded-summary border border-line bg-card px-5 py-5">
              <AreaHead area={area} meta={`${count}건 · ${RECORD_DAYS[area].length}일`} end={<StatusBadge state={done ? 'done' : 'todo'} />} />
              <div className="mt-3.5 flex items-center gap-3.5">
                <ActivitySheet id={info.sheet} className="w-[150px] shrink-0 max-sm:w-[112px]" />
                <div className="min-w-0">
                  <div className="text-[13.8px] font-bold text-muted">이 영역 한 줄 · AI 초안</div>
                  <p className="mt-0.5 text-[16.5px] leading-[1.4] font-extrabold tracking-[-0.01em] text-ink">{info.one}</p>
                  <p className="mt-1 text-[14.3px] text-muted">배운 것 · {info.learned}</p>
                </div>
              </div>
              <div className="mt-3.5 flex flex-col gap-2">
                {list.map((sentence) => (
                  <SentenceRow
                    key={sentence.id}
                    sentenceId={sentence.id}
                    text={sentence.text}
                    recordIds={sourcesOf(sentence.id)}
                    applied={applied.has(sentence.id)}
                    onApply={() => onApply(sentence.id)}
                    onEdit={() => onEdit(sentence.id)}
                    onOpenSource={onEdit}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <section aria-label="담임 한마디" className="rounded-summary border border-line bg-card px-5 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h2 className="text-base font-bold text-ink">담임 한마디</h2>
            <span className="text-[14.3px] text-muted">선택 · 학부모 리포트에 그대로 실려요</span>
          </div>
          <span className="rounded-full bg-soft px-3 py-[3px] text-[13.8px] font-bold text-ink">기록이 아니라 선생님의 생각으로 표시돼요</span>
        </div>
        <textarea
          value={teacherNote}
          onChange={(event) => onTeacherNote(event.target.value)}
          rows={2}
          aria-label="담임 한마디"
          placeholder="비워 두면 학부모 리포트에 싣지 않아요."
          className="mt-3 block min-h-[46px] w-full resize-none rounded-input border border-line bg-card px-3.5 py-2.5 text-[14px] leading-[1.6] text-ink [field-sizing:content] focus:border-ink focus:outline-none"
        />
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
        <RecordMap />
        <SpecialCard
          sentences={sentences}
          expr={expr}
          onExprReplace={onExprReplace}
          onExprEdit={onExprEdit}
          onExprRemove={onExprRemove}
          onExprRestore={onExprRestore}
        />
      </div>
    </div>
  )
}

/** 한 달 요약: 「요약 고치기」를 누르면 머리 문장과 세 칸이 그 자리에서 입력칸이 됩니다. 근거 줄은 고칠 수 없습니다. */
function SummaryCard({ summary, onSummary }: { summary: SummaryDraft; onSummary: (next: SummaryDraft) => void }) {
  const [editing, setEditing] = useState(false)
  const input =
    'block w-full resize-none rounded-[10px] border border-line-strong bg-white px-3 py-2 text-ink [field-sizing:content] focus:border-ink focus:outline-none'
  return (
    <section aria-label="한 달 요약" className="rounded-summary border-[1.5px] border-ink bg-lav-t px-5 py-5 shadow-pick md:px-6">
      <div className="flex items-start gap-4 md:gap-5">
        <Character name="emo-joy" size="md" decorative className="mt-1 max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[13.8px] font-bold text-muted">한 달 요약</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-ai px-2.5 py-[2px] text-[13.8px] leading-5 font-bold text-ink">
              <span aria-hidden>✦</span>AI 초안
            </span>
          </div>
          {editing ? (
            <textarea
              value={summary.head}
              onChange={(event) => onSummary({ ...summary, head: event.target.value })}
              aria-label="한 달 요약 머리 문장"
              className={`${input} mt-2 text-[20px] leading-[1.4] font-extrabold`}
            />
          ) : (
            <p className="mt-1.5 text-xl leading-snug font-extrabold tracking-[-0.02em] text-ink md:text-[25px] md:leading-[1.35]">{summary.head}</p>
          )}
        </div>
        <button
          type="button"
          className={`${editing ? SMALL_PRIMARY : SMALL_SECONDARY} max-sm:hidden`}
          onClick={() => setEditing((value) => !value)}
          disabled={editing && !summary.head.trim()}
        >
          {editing ? '다 고쳤어요' : '요약 고치기'}
        </button>
      </div>
      <dl className="mt-4 grid gap-2.5 md:grid-cols-3">
        {SUMMARY_V4.points.map((point, index) => (
          <div key={point.label} className="flex flex-col rounded-[14px] bg-white px-3.5 py-3">
            <dt className="text-[13.8px] font-bold text-ink">{point.label}</dt>
            <dd className="mt-1 flex-1 text-[14.5px] leading-[1.6] text-ink">
              {editing ? (
                <textarea
                  value={summary.points[index] ?? ''}
                  onChange={(event) => {
                    const points = [...summary.points]
                    points[index] = event.target.value
                    onSummary({ ...summary, points })
                  }}
                  aria-label={`${point.label} 고치기`}
                  className={`${input} text-[14.5px] leading-[1.6]`}
                />
              ) : (
                summary.points[index]
              )}
            </dd>
            <dd className="mt-1.5 text-[13.3px] text-muted">{point.base}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className={`${editing ? SMALL_PRIMARY : SMALL_SECONDARY} mt-3 sm:hidden`}
        onClick={() => setEditing((value) => !value)}
      >
        {editing ? '다 고쳤어요' : '요약 고치기'}
      </button>
    </section>
  )
}

/** 한 달 기록을 점으로. 점 하나 = 그 영역 활동 기록이 남은 날. */
function RecordMap() {
  return (
    <Card className="rounded-summary px-5 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">{PERIOD.label} 기록 지도</h2>
        <span className="text-[14.3px] text-muted">점 하나 = 그 영역 활동 기록이 남은 날</span>
      </div>
      <div className="mt-3.5 grid grid-cols-[96px_1fr_36px] items-center gap-x-3 gap-y-2.5 sm:grid-cols-[120px_1fr_40px]">
        {AREA_ORDER.map((area) => {
          const days = new Set(RECORD_DAYS[area])
          return (
            <div key={area} className="contents">
              <span className="text-[13.5px] font-semibold whitespace-nowrap text-ink">{AREA_NAME[area]}</span>
              <div className="grid grid-cols-[repeat(31,minmax(0,1fr))] gap-[3px]" role="img" aria-label={`${AREA_NAME[area]} 기록이 남은 날 ${days.size}일`}>
                {DAYS.map((day) => (
                  <i key={day} className={`block aspect-square rounded-[3px] ${days.has(day) ? AREA_DOT[area] : 'bg-[#F1EEF5]'}`} />
                ))}
              </div>
              <span className="text-right text-[14.3px] text-muted">{days.size}일</span>
            </div>
          )
        })}
        <span />
        <div className="flex justify-between text-[14.3px] text-muted">
          <span>10/1</span>
          <span>10/15</span>
          <span>10/31</span>
        </div>
        <span />
      </div>
      <p className="mt-3.5 rounded-input bg-soft px-3.5 py-2.5 text-[14.3px] leading-[1.6] text-ink">
        <b className="font-bold">AI가 읽은 내용</b> · {MAP_NOTE}
      </p>
    </Card>
  )
}

/** 기록에서 보인 특별한 점: 여러 번 보인 모습 + 표현 점검 + 기록으로 확인되는 변화. */
function SpecialCard({
  sentences,
  expr,
  onExprReplace,
  onExprEdit,
  onExprRemove,
  onExprRestore,
}: {
  sentences: DraftSentence[]
  expr: ExprState
  onExprReplace: () => void
  onExprEdit: (text: string) => void
  onExprRemove: () => void
  onExprRestore: () => void
}) {
  const byId = new Map(sentences.map((sentence) => [sentence.id, sentence]))
  const strengths = STRENGTH_V4.filter((item) => byId.has(item.sentenceId))
  const check = byId.get(EXPRESSION_CHECK.sentenceId)
  const journey = byId.has('s22')

  return (
    <Card className="rounded-summary px-5 py-5">
      <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">기록에서 보인 특별한 점</h2>
      {strengths.length > 0 ? (
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
          {strengths.map((item) => (
            <div key={item.sentenceId} className={`rounded-[14px] px-3.5 py-3 ${item.tone}`}>
              <div className="flex items-center gap-2.5">
                <Character name={item.character} size="xs" decorative className="h-[48px]!" />
                <div className="min-w-0">
                  <div className="text-[13.8px] font-bold text-muted">여러 번 보인 모습</div>
                  <b className="block text-[15px] leading-snug whitespace-nowrap text-ink">{item.name}</b>
                </div>
              </div>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-ink">{byId.get(item.sentenceId)?.text}</p>
              <p className="mt-1 text-[13.3px] text-muted">{item.base}</p>
            </div>
          ))}
        </div>
      ) : null}

      {check ? (
        <ExpressionCheck
          text={check.text}
          expr={expr}
          onReplace={onExprReplace}
          onEdit={onExprEdit}
          onRemove={onExprRemove}
          onRestore={onExprRestore}
        />
      ) : null}

      {journey ? (
        <div className="mt-4">
          <div className="text-[13.8px] font-bold text-muted">기록으로 확인되는 변화</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-2">
            {JOURNEY_V4.map((step, index) => (
              <span key={step.label} className="flex items-center gap-2">
                {index > 0 ? (
                  <span aria-hidden className="text-[14.3px] text-ink">
                    →
                  </span>
                ) : null}
                <span
                  className={`inline-flex items-center rounded-full px-3 py-[3px] text-[13.8px] leading-5 font-bold whitespace-nowrap text-ink ${
                    index === JOURNEY_V4.length - 1 ? 'bg-area-relation' : 'bg-soft'
                  }`}
                >
                  {step.date} {step.label}
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  )
}

/** 표현 점검 칸: 제안으로 바꾸기 · 직접 고치기 · 리포트에서 빼기. 처리하면 한 줄로 접힙니다. */
function ExpressionCheck({
  text,
  expr,
  onReplace,
  onEdit,
  onRemove,
  onRestore,
}: {
  text: string
  expr: ExprState
  onReplace: () => void
  onEdit: (text: string) => void
  onRemove: () => void
  onRestore: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(text)

  if (expr.state === 'removed') {
    return (
      <div className="mt-3.5 flex items-center gap-3 rounded-[14px] border border-dashed border-line-strong px-3.5 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-[13.8px] font-bold text-muted">리포트에서 뺐어요 · 학부모 화면에 보이지 않아요</div>
          <p className="mt-0.5 text-[14px] text-muted line-through opacity-70">{text}</p>
        </div>
        <button type="button" className={SMALL_SECONDARY} onClick={onRestore}>
          다시 넣기
        </button>
      </div>
    )
  }
  if (expr.state === 'replaced' || expr.state === 'edited') {
    return (
      <div className="mt-3.5 flex items-start gap-2.5 rounded-[14px] bg-mint-t px-3.5 py-3">
        <CheckIcon className="mt-1 text-[#1F6B4C]" />
        <div className="min-w-0">
          <div className="text-[13.8px] font-bold text-[#1F6B4C]">{expr.state === 'replaced' ? '바꿨어요' : '고쳤어요'}</div>
          <p className="mt-0.5 text-[14px] leading-[1.6] text-ink">{text}</p>
        </div>
      </div>
    )
  }
  return (
    <div className="mt-3.5 rounded-[14px] border-[1.5px] border-[#F2C14E] bg-[#FFFCF0] px-3.5 py-3">
      <div className="text-[13.8px] font-bold text-[#8A5A00]">표현 점검 · 이 문장은 부족한 점처럼 읽힐 수 있어요</div>
      {editing ? (
        <>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={2}
            aria-label="문장 직접 고치기"
            className="mt-2 block w-full resize-none rounded-[10px] border border-line-strong bg-white px-3 py-2 text-[14px] leading-[1.6] text-ink focus:border-ink focus:outline-none"
          />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              className={SMALL_PRIMARY}
              disabled={!draft.trim() || draft.trim() === text}
              onClick={() => {
                onEdit(draft.trim())
                setEditing(false)
              }}
            >
              저장
            </button>
            <button
              type="button"
              className={SMALL_SECONDARY}
              onClick={() => {
                setDraft(text)
                setEditing(false)
              }}
            >
              취소
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2">
            <span className="inline rounded-[6px] bg-hl px-2 py-1 text-[14px] leading-[1.9] text-ink [box-decoration-break:clone]">{text}</span>
          </p>
          <p className="mt-1.5 text-[14px] leading-[1.6] text-ink">
            바꿔 보면 <b className="font-bold">"{EXPRESSION_CHECK.suggestion}"</b>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button type="button" className={SMALL_PRIMARY} onClick={onReplace}>
              제안으로 바꾸기
            </button>
            <button type="button" className={SMALL_SECONDARY} onClick={() => setEditing(true)}>
              직접 고치기
            </button>
            <button type="button" className={SMALL_SECONDARY} onClick={onRemove}>
              리포트에서 빼기
            </button>
          </div>
        </>
      )}
    </div>
  )
}
