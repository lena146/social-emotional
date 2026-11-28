import { useState } from 'react'
import { QUESTION_EXAMPLES } from '../data/mock.ts'
import { countParent } from '../lib/logParent.ts'
import { PendingLabel, usePending, WAIT } from '../ui/Loading.tsx'
import Sheet from './Sheet.tsx'

/** 「선생님께 질문 남기기」. 실제로 보내지 않고 안내만 합니다. */
export default function AskSheet({ initial, onClose }: { initial: string; onClose: () => void }) {
  const [question, setQuestion] = useState(initial)
  const [sent, setSent] = useState(false)
  const sending = usePending<'send'>()

  function send() {
    const text = question.trim()
    if (!text || sent || sending.isBusy()) return
    countParent('questionsSent')
    if (initial && text !== initial.trim()) countParent('questionsEdited')
    sending.run('send', WAIT.send, () => setSent(true))
  }

  return (
    <Sheet
      title="선생님께 질문 남기기"
      layer="z-30"
      full
      closeLabel={sent ? '닫기' : '취소'}
      onClose={onClose}
      footer={
        sent ? (
          <button type="button" onClick={onClose} className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action">
            리포트로 돌아가기
          </button>
        ) : (
          <button
            type="button"
            disabled={question.trim().length === 0}
            onClick={send}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action disabled:opacity-50"
          >
            <PendingLabel pending={sending.pending !== null} label="남기기" pendingLabel="남기는 중…" />
          </button>
        )
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        {sent ? (
          <div role="status" className="step-in rounded-[18px] bg-card px-5 py-6">
            <p className="text-lg font-bold text-ink">질문을 남겼습니다</p>
            <p className="mt-2 text-base leading-7 text-muted">이 화면에서는 실제로 보내지 않습니다.</p>
            <p className="mt-4 rounded-[14px] bg-soft px-4 py-3 text-base leading-7 text-ink">{question.trim()}</p>
          </div>
        ) : (
          <>
            {initial ? null : (
              <>
                <p className="text-sm text-muted">예시를 누르면 입력란에 채워집니다.</p>
                <div className="mt-2 space-y-2">
                  {QUESTION_EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => setQuestion(example)}
                      className="w-full rounded-[14px] bg-card px-4 py-2.5 text-left text-base leading-7 text-ink"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </>
            )}
            <label htmlFor="ask-teacher" className={`block text-sm font-semibold text-muted ${initial ? '' : 'mt-5'}`}>
              {initial ? '정리한 질문 · 고칠 수 있습니다' : '질문'}
            </label>
            <textarea
              id="ask-teacher"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={5}
              maxLength={500}
              placeholder="더 알고 싶은 점을 적어 주세요"
              className="mt-2 w-full resize-none rounded-[18px] border border-line outline-none focus:border-accent bg-card px-4 py-3 text-base leading-7 text-ink placeholder:text-placeholder"
            />
          </>
        )}
      </div>
    </Sheet>
  )
}
