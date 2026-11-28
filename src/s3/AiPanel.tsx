import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check } from 'lucide-react'
import { CHAT_CHIPS, type ChipId } from '../data/mockS3.ts'
import { Button, Card } from '../ui/index.ts'
import { TypingBubble } from '../ui/Loading.tsx'
import { replyText } from './chat.ts'
import type { ChatMsg } from './state.ts'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

type Props = {
  chat: ChatMsg[]
  /** AI 답을 기다리는 중이면 「입력 중」 말풍선을 보입니다. */
  typing?: boolean
  onChip: (chip: ChipId) => void
  onType: (text: string) => void
  onLike: (id: string) => void
  onUndo: (id: string) => void
}

/** 오른쪽 「AI와 계획 다듬기」 칸. 칩이나 입력 → 미리 써 둔 답(각본). */
export default function AiPanel({ chat, typing = false, onChip, onType, onLike, onUndo }: Props) {
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [chat.length, typing])

  function send() {
    const text = draft.trim()
    if (!text || typing) return
    onType(text)
    setDraft('')
  }

  return (
    <Card tone="float" pad={false} className="flex flex-col overflow-hidden xl:sticky xl:top-8">
      <div className="border-b border-line px-4 py-3.5">
        <h2 className="text-[15px] font-bold">AI와 계획 다듬기</h2>
      </div>
      <div
        ref={listRef}
        className="flex max-h-[520px] min-h-[420px] flex-col gap-2.5 overflow-y-auto p-3.5 text-[13.5px] leading-[1.55]"
        aria-live="polite"
      >
        {chat.map((msg) =>
          msg.role === 'user' ? (
            <p key={msg.id} className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-ink px-3 py-2 text-white">
              {msg.text}
            </p>
          ) : (
            <div key={msg.id} className="max-w-[92%] self-start rounded-[14px_14px_14px_4px] bg-lav-t px-3 py-2.5">
              <p>{replyText(msg)}</p>
              {msg.status === 'open' ? (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => onLike(msg.id)}>
                    좋아요
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => onUndo(msg.id)}>
                    되돌리기
                  </Button>
                </div>
              ) : msg.status === 'liked' ? (
                <p className="mt-1.5 flex items-center gap-1 text-[12.5px] font-semibold text-muted">
                  <Check className="size-3.5" aria-hidden />
                  반영했어요
                </p>
              ) : msg.status === 'undone' ? (
                <p className="mt-1.5 text-[12.5px] font-semibold text-muted">되돌렸어요</p>
              ) : null}
            </div>
          ),
        )}
        {typing ? <TypingBubble /> : null}
      </div>
      <div className="border-t border-line px-3 py-2.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {CHAT_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onChip(chip.id)}
              className={`rounded-full bg-soft px-3 py-1 text-[12.5px] font-semibold text-ink hover:bg-lav-t ${FOCUS}`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <form
          className="relative"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <label htmlFor="s3-ai-input" className="sr-only">
            AI에게 요청하기
          </label>
          <input
            id="s3-ai-input"
            value={draft}
            maxLength={200}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="AI에게 요청하기"
            className={`block min-h-11 w-full rounded-input border border-line bg-[#FAF9FC] py-2.5 pr-12 pl-3 text-[14px] text-ink placeholder:text-muted ${FOCUS}`}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="보내기"
            className={`absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-action text-on-action disabled:opacity-30 ${FOCUS}`}
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </Card>
  )
}
