// 교사 2단계 (T2b, 고민 8-A): 숫자 요약 3칸 + 질문 카드마다 활동지와 「학교에서 · 집에서」 나란히.
import { useState } from 'react'
import { PARENT_REPLY } from '../../data/mockS2.ts'
import { ActivitySheet, Button } from '../../ui/index.ts'
import type { SheetId } from '../../ui/index.ts'
import { FIELD, Label } from '../parts.tsx'
import { topicById, type Question, type TeacherState } from './state.ts'

type Props = {
  state: TeacherState
  locked: boolean
  onQuestions: (questions: Question[]) => void
  onEdit: (id: string) => void
  onAdd: () => void
}

export default function PrepStep({ state, locked, onQuestions, onEdit, onAdd }: Props) {
  const [openId, setOpenId] = useState<string | null>(state.questions[0]?.id ?? null)
  const [editing, setEditing] = useState<string | null>(null)
  const [reorder, setReorder] = useState(false)
  const materialCount = state.picked.reduce((sum, id) => sum + (state.materials[id]?.length ?? 0), 0)

  function setText(id: string, text: string) {
    onQuestions(state.questions.map((q) => (q.id === id ? { ...q, text } : q)))
  }

  function move(index: number, by: -1 | 1) {
    const to = index + by
    if (to < 0 || to >= state.questions.length) return
    const next = [...state.questions]
    ;[next[index], next[to]] = [next[to], next[index]]
    onQuestions(next)
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid gap-3.5 sm:grid-cols-3">
        <Stat tone="bg-lav-t" big={String(state.picked.length)} label="이야기할 주제" />
        <Stat tone="bg-mint-t" big={String(materialCount)} label="함께 볼 자료" />
        <Stat tone="bg-butter-t" big={PARENT_REPLY.ask.short} label="학부모가 묻고 싶은 점" small />
      </div>

      {state.questions.map((q, index) => {
        const open = openId === q.id
        const topic = topicById(state, q.topicId)
        const sheet = (q.topicId ? state.materials[q.topicId]?.[0] : q.parentAsk ? PARENT_REPLY.askSheet : undefined) as
          | SheetId
          | undefined
        const answer = q.topicId ? PARENT_REPLY.answers[q.topicId]?.short : q.parentAsk ? PARENT_REPLY.ask.full : undefined
        const school = topic ? topic.school : q.parentAsk ? PARENT_REPLY.askSchool : undefined
        const hint = q.parentAsk ? '학부모가 묻고 싶은 점' : q.custom ? '직접 추가한 질문' : ''

        return (
          <div
            key={q.id}
            className={`rounded-card p-5 ${open ? 'border-[1.5px] border-ink bg-card shadow-pick' : 'border border-line bg-card'}`}
          >
            <div className="flex items-start gap-3">
              {editing === q.id ? (
                <input
                  autoFocus
                  aria-label="질문 고치기"
                  className={`${FIELD} min-w-0 flex-1 text-base font-bold`}
                  value={q.text}
                  placeholder="상담에서 물어볼 질문을 적어요"
                  onChange={(event) => setText(q.id, event.target.value)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : q.id)}
                  aria-expanded={open}
                  className="min-w-0 flex-1 pr-4 text-left focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className={open ? 'text-[19px] leading-7 font-extrabold tracking-[-0.02em]' : 'text-base font-bold'}>
                    {q.text || '(빈 질문)'}
                  </span>
                </button>
              )}
              <div className="flex shrink-0 items-center gap-1.5">
                {reorder ? (
                  <>
                    <Button variant="secondary" size="sm" aria-label="위로" disabled={index === 0} onClick={() => move(index, -1)}>
                      ↑
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="아래로"
                      disabled={index === state.questions.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </Button>
                  </>
                ) : open || editing === q.id ? (
                  locked ? null : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (editing === q.id) setEditing(null)
                        else {
                          setEditing(q.id)
                          onEdit(q.id)
                        }
                      }}
                    >
                      {editing === q.id ? '다 고쳤어요' : '고치기'}
                    </Button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpenId(q.id)}
                    className="text-[13px] whitespace-nowrap text-muted hover:text-ink"
                  >
                    {hint ? `${hint} · ` : ''}펼치기 ▾
                  </button>
                )}
              </div>
            </div>

            {open && (topic || q.parentAsk) ? (
              <div className={`mt-3.5 grid items-start gap-3.5 ${sheet ? 'md:grid-cols-[200px_1fr_1fr]' : 'md:grid-cols-2'}`}>
                {sheet ? <ActivitySheet id={sheet} className="max-md:max-w-[240px]" /> : null}
                <div className="rounded-[14px] bg-[#FAF9FC] p-3.5">
                  <Label>학교에서 · 활동 기록</Label>
                  <div className="mt-1 text-base leading-6 font-bold">{school ?? '연결한 활동 기록 없음'}</div>
                </div>
                <div className="rounded-[14px] bg-lav-t p-3.5">
                  <Label>{q.parentAsk ? '집에서 · 학부모가 남긴 말' : '집에서 · 학부모 답'}</Label>
                  {answer ? (
                    <div className="mt-1 text-base leading-6 font-bold">{answer}</div>
                  ) : (
                    <div className="mt-1 text-[14px] leading-6 text-muted">학부모 답 없음 · 상담에서 물어보기</div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )
      })}

      {locked ? null : (
        <div className="flex flex-wrap items-center gap-1 text-[13px] text-muted">
          <button type="button" onClick={() => setReorder((v) => !v)} className="hover:text-ink" aria-pressed={reorder}>
            {reorder ? '순서 다 바꿨어요' : '질문 순서 바꾸기'}
          </button>
          <span aria-hidden>·</span>
          <button
            type="button"
            className="hover:text-ink"
            onClick={() => {
              const id = `q-add-${Date.now()}`
              onQuestions([...state.questions, { id, text: '', custom: true }])
              onAdd()
              setOpenId(id)
              setEditing(id)
              setReorder(false)
            }}
          >
            질문 추가 +
          </button>
        </div>
      )}
    </div>
  )
}

function Stat({ tone, big, label, small }: { tone: string; big: string; label: string; small?: boolean }) {
  return (
    <div className={`rounded-card p-5 ${tone}`}>
      <div className={small ? 'text-lg leading-[42px] font-extrabold' : 'text-[28px] leading-[42px] font-extrabold'}>{big}</div>
      <div className="text-[13px] text-muted">{label}</div>
    </div>
  )
}
