// 교사 3단계 (T2c): 상담 요약(AI 초안) + 질문마다 학교/집 · 나눈 내용 · 정한 일(학교/가정) + 다음 상담 때 볼 것 + 상담 메모.
import { useState } from 'react'
import { COUNSEL_MEMO_FOR_TEACHER, PARENT_REPLY, RECORD_EXAMPLES, materialOf } from '../../data/mockS2.ts'
import { Button, Card, Chip, SourceChip } from '../../ui/index.ts'
import { FIELD, Label } from '../parts.tsx'
import { topicById, type TeacherState } from './state.ts'

type Field = 'talk' | 'school' | 'home'

type Props = {
  state: TeacherState
  onSummary: (summary: TeacherState['summary']) => void
  onSummaryEdit: () => void
  onField: (field: Field, id: string, text: string) => void
  onNextCheck: (text: string) => void
}

export default function RecordStep({ state, onSummary, onSummaryEdit, onField, onNextCheck }: Props) {
  const [editSummary, setEditSummary] = useState(false)
  const questions = state.questions.filter((q) => q.text.trim())

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
      <div className="flex min-w-0 flex-col gap-3.5">
        <div className="rounded-card border-[1.5px] border-ink bg-lav-t p-5 shadow-pick">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Label>상담 요약</Label>
              <Chip kind="ai" />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (!editSummary) onSummaryEdit()
                setEditSummary((v) => !v)
              }}
            >
              {editSummary ? '다 고쳤어요' : '고치기'}
            </Button>
          </div>
          {editSummary ? (
            <div className="mt-2 flex flex-col gap-2">
              <textarea
                aria-label="상담 요약 첫 문장"
                rows={2}
                className={`${FIELD} resize-none bg-white text-base font-bold`}
                value={state.summary.headline}
                onChange={(event) => onSummary({ ...state.summary, headline: event.target.value })}
              />
              <textarea
                aria-label="상담 요약 덧붙이는 문장"
                rows={2}
                className={`${FIELD} resize-none bg-white`}
                value={state.summary.sub}
                onChange={(event) => onSummary({ ...state.summary, sub: event.target.value })}
              />
            </div>
          ) : (
            <>
              <div className="mt-1 pr-4 text-lg leading-7 font-extrabold">{state.summary.headline}</div>
              {state.summary.sub ? <div className="mt-1 text-[13px] leading-5 text-muted">{state.summary.sub}</div> : null}
            </>
          )}
        </div>

        {questions.map((q) => {
          const topic = topicById(state, q.topicId)
          const firstSheet = q.topicId ? state.materials[q.topicId]?.[0] : q.parentAsk ? PARENT_REPLY.askSheet : undefined
          const material = firstSheet ? materialOf(firstSheet) : undefined
          const title = topic ? topic.short : q.parentAsk ? PARENT_REPLY.askShort : q.text
          const school = topic ? topic.schoolShort : q.parentAsk ? PARENT_REPLY.askSchool : undefined
          const home = q.topicId ? PARENT_REPLY.answers[q.topicId]?.short : q.parentAsk ? PARENT_REPLY.ask.full : undefined
          return (
            <Card key={q.id}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 pr-2 text-lg leading-7 font-extrabold tracking-[-0.02em]">{title}</h2>
                {material ? <SourceChip label={material.name} area={material.area} prefix="출처" /> : null}
              </div>
              {school || home ? (
                <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-input bg-[#FAF9FC] px-3 py-2.5">
                    <Label>학교에서</Label>
                    <div className="text-[14px] leading-6">{school ?? '—'}</div>
                  </div>
                  <div className="rounded-input bg-lav-t px-3 py-2.5">
                    <Label>집에서</Label>
                    <div className="text-[14px] leading-6">{home ?? '학부모 답 없음'}</div>
                  </div>
                </div>
              ) : null}
              <label className="mt-3 block">
                <Label>나눈 내용</Label>
                <textarea
                  rows={2}
                  className={`${FIELD} mt-1 resize-y`}
                  value={state.talk[q.id] ?? ''}
                  placeholder={`예: ${RECORD_EXAMPLES.talk}`}
                  onChange={(event) => onField('talk', q.id, event.target.value)}
                />
              </label>
              <Label className="mt-3">정한 일</Label>
              <div className="mt-1 grid gap-3 sm:grid-cols-2">
                <label className="block rounded-input border border-line px-3 py-2.5">
                  <Label>학교에서</Label>
                  <input
                    className="w-full bg-transparent text-[14px] leading-6 font-bold placeholder:font-normal placeholder:text-muted/70 focus:outline-none"
                    value={state.school[q.id] ?? ''}
                    placeholder={`예: ${RECORD_EXAMPLES.school}`}
                    onChange={(event) => onField('school', q.id, event.target.value)}
                  />
                </label>
                <label className="block rounded-input border border-line px-3 py-2.5">
                  <Label>가정에서</Label>
                  <input
                    className="w-full bg-transparent text-[14px] leading-6 font-bold placeholder:font-normal placeholder:text-muted/70 focus:outline-none"
                    value={state.home[q.id] ?? ''}
                    placeholder={`예: ${RECORD_EXAMPLES.home}`}
                    onChange={(event) => onField('home', q.id, event.target.value)}
                  />
                </label>
              </div>
            </Card>
          )
        })}

        <Card>
          <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">다음 상담 때 다시 볼 것</h2>
          <input
            aria-label="다음 상담 때 다시 볼 것"
            className={`${FIELD} mt-2`}
            value={state.nextCheck}
            placeholder={`예: ${RECORD_EXAMPLES.nextCheck}`}
            onChange={(event) => onNextCheck(event.target.value)}
          />
        </Card>
      </div>

      <aside className="rounded-card bg-[#FAF9FC] p-5 lg:sticky lg:top-5">
        <h2 className="text-base font-bold">
          상담 메모 <span className="text-[13px] font-normal text-muted">(진행자가 학부모 역할)</span>
        </h2>
        <ul className="mt-2.5 flex flex-col gap-2 text-[13.5px] leading-5">
          {COUNSEL_MEMO_FOR_TEACHER.map((line) => (
            <li key={line} className="rounded-card border border-line bg-card px-2.5 py-2">
              {line}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
