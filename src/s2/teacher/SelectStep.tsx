// 교사 1단계 (T2a, 고민 6-A 수정안): 한 달 기록을 영역 구분 없이 모아 AI가 추천한 통합 주제 + 주제마다 함께 보여 줄 자료 고르기.
import { useState } from 'react'
import { MATERIALS, materialOf } from '../../data/mockS2.ts'
import { ActivitySheet, Button, Card, Chip } from '../../ui/index.ts'
import type { SheetId } from '../../ui/index.ts'
import { CheckMark, FIELD, Label, PickPill } from '../parts.tsx'
import { allTopics, type TeacherState, type Topic } from './state.ts'

type Props = {
  state: TeacherState
  locked: boolean
  onPick: (id: string) => void
  onMaterial: (topicId: string, sheet: string) => void
  onAsk: (topicId: string, ask: string) => void
  onCreate: (title: string, materials: SheetId[]) => void
}

export default function SelectStep({ state, locked, onPick, onMaterial, onAsk, onCreate }: Props) {
  const topics = allTopics(state)
  const picked = state.picked.map((id) => topics.find((topic) => topic.id === id)).filter((t): t is Topic => Boolean(t))
  const materialCount = picked.reduce((sum, topic) => sum + (state.materials[topic.id]?.length ?? 0), 0)

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="flex min-w-0 flex-col gap-3.5">
        {topics.map((topic) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            on={state.picked.includes(topic.id)}
            chosen={state.materials[topic.id] ?? []}
            locked={locked}
            onPick={() => onPick(topic.id)}
            onMaterial={(sheet) => onMaterial(topic.id, sheet)}
          />
        ))}
        {locked ? null : <CreateTopic onCreate={onCreate} />}
      </div>

      <Card className="lg:sticky lg:top-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">보낼 내용</h2>
          <span className="text-[13px] text-muted">
            주제 {picked.length} · 자료 {materialCount}
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-2.5">
          {picked.map((topic) => {
            const sheets = state.materials[topic.id] ?? []
            const asks = state.asks[topic.id] ?? []
            return (
              <div key={topic.id} className="rounded-[14px] border border-line p-3.5">
                <div className="font-extrabold">{topic.title}</div>
                {sheets.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {sheets.map((sheet) => (
                      <ActivitySheet key={sheet} id={sheet as SheetId} className="w-[110px]" />
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] text-muted">함께 보여 줄 자료를 하나 이상 골라 주세요.</p>
                )}
                <Label className="mt-3">학부모에게 물어볼 점</Label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {topic.askChips.map((ask) => (
                    <PickPill key={ask} on={asks.includes(ask)} disabled={locked} onClick={() => onAsk(topic.id, ask)}>
                      {ask}
                    </PickPill>
                  ))}
                </div>
              </div>
            )
          })}
          {locked ? null : (
            <div className="rounded-[14px] border-[1.5px] border-dashed border-line-strong p-4 text-center text-[13px] text-muted">
              주제를 담으면 여기에 쌓여요
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

function TopicCard({
  topic,
  on,
  chosen,
  locked,
  onPick,
  onMaterial,
}: {
  topic: Topic
  on: boolean
  chosen: string[]
  locked: boolean
  onPick: () => void
  onMaterial: (sheet: string) => void
}) {
  return (
    <div
      className={`rounded-card p-5 ${on ? 'border-[1.5px] border-ink bg-lav-t shadow-pick' : 'border border-line bg-card'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {topic.rank ? <Chip kind="ai">AI 추천 {topic.rank}</Chip> : <Chip kind="pick">직접 만든 주제</Chip>}
          {topic.areas.map((area) => (
            <Chip key={area} kind="area" area={area} />
          ))}
        </div>
        {on ? (
          <button
            type="button"
            disabled={locked}
            onClick={onPick}
            title={locked ? undefined : '누르면 이 주제를 빼요'}
            className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Chip kind="confirmed">이야기할 주제</Chip>
          </button>
        ) : locked ? null : (
          <Button variant="secondary" size="sm" onClick={onPick}>
            이 주제 담기
          </Button>
        )}
      </div>
      <div className="mt-2.5 text-lg leading-7 font-extrabold">{topic.title}</div>
      <div className="mt-0.5 text-[13px] text-muted">추천 이유 · {topic.reason}</div>
      <Label className="mt-3">함께 보여 줄 자료 고르기</Label>
      <div className="mt-2 flex flex-wrap items-start gap-3">
        {topic.materials.map((sheet) => {
          const checked = chosen.includes(sheet)
          const name = materialOf(sheet)?.name ?? sheet
          return (
            <label key={sheet} className={`w-[150px] shrink-0 ${locked ? '' : 'cursor-pointer'}`}>
              <ActivitySheet id={sheet} />
              <span className="mt-1.5 flex items-center gap-1.5">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  disabled={locked}
                  onChange={() => onMaterial(sheet)}
                />
                <CheckMark on={checked} />
                <span className="text-[13px] leading-5">{name}</span>
              </span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

/** 「다른 주제 직접 만들기 +」: 주제 이름 + 한 달 기록에서 자료 고르기. */
function CreateTopic({ onCreate }: { onCreate: (title: string, materials: SheetId[]) => void }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [sheets, setSheets] = useState<SheetId[]>([])

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-start text-[13px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        다른 주제 직접 만들기 +
      </button>
    )
  }

  const ready = title.trim() !== '' && sheets.length > 0
  return (
    <Card>
      <div className="text-base font-bold">다른 주제 직접 만들기</div>
      <label className="mt-3 block">
        <Label>주제 이름</Label>
        <input
          className={`${FIELD} mt-1.5`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="예: 맡은 일을 꾸준히 해내기"
        />
      </label>
      <Label className="mt-3">함께 보여 줄 자료 고르기 · 이번 달 기록</Label>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {MATERIALS.map((m) => {
          const checked = sheets.includes(m.sheet)
          return (
            <label key={m.sheet} className="min-w-0 cursor-pointer">
              <ActivitySheet id={m.sheet} />
              <span className="mt-1.5 flex items-center gap-1.5">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => setSheets((list) => (checked ? list.filter((s) => s !== m.sheet) : [...list, m.sheet]))}
                />
                <CheckMark on={checked} />
                <span className="text-[13px] leading-5">{m.name}</span>
              </span>
            </label>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
          취소
        </Button>
        <Button
          size="sm"
          disabled={!ready}
          onClick={() => {
            onCreate(title.trim(), sheets)
            setOpen(false)
            setTitle('')
            setSheets([])
          }}
        >
          주제 만들고 담기
        </Button>
      </div>
    </Card>
  )
}
