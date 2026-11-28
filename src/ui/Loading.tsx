import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Character, { type CharacterName } from './Character.tsx'

/**
 * 기다림 표시 (데모용 짧은 대기).
 * - 버튼: 점 세 개 + 「보내는 중…」 (PendingLabel)
 * - AI가 일하는 단계: 캐릭터 + 점 세 개 + 짧은 문구 카드 (AiWorking)
 * - 채팅: AI 답 전에 「입력 중」 말풍선 (TypingBubble)
 * - 단계 전환: 본문이 살짝 올라오는 효과 (StepFade). 애니메이션이 안 돌아도 내용은 그대로 보입니다.
 */

/** 기다리는 시간(ms). 일반 전송은 짧게, AI가 만드는 단계는 조금 길게. */
export const WAIT = { send: 600, ai: 1500, reply: 1300 } as const

/** 점 세 개. 색은 글자 색(currentColor)을 따릅니다. */
export function Dots({ className = '' }: { className?: string }) {
  return (
    <span className={`loading-dots ${className}`} aria-hidden>
      <span />
      <span />
      <span />
    </span>
  )
}

/** 버튼 안 글자. pending이면 점 세 개 + 대기 문구로 바뀝니다. */
export function PendingLabel({ pending, label, pendingLabel }: { pending: boolean; label: ReactNode; pendingLabel: ReactNode }) {
  if (!pending) return <>{label}</>
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <Dots />
      {pendingLabel}
    </span>
  )
}

/** AI가 정리·생성하는 동안 본문 자리에 놓는 카드. */
export function AiWorking({
  title,
  sub,
  character = 'cast-mongi',
  compact = false,
}: {
  title: ReactNode
  sub?: ReactNode
  character?: CharacterName
  /** 폰 화면처럼 좁은 곳 */
  compact?: boolean
}) {
  return (
    <div className={`flex justify-center ${compact ? 'py-10' : 'py-20'}`} role="status" aria-live="polite">
      <div
        className={`step-in flex w-full max-w-[420px] flex-col items-center rounded-card border border-line bg-white text-center ${
          compact ? 'px-5 py-7' : 'px-8 py-10'
        }`}
      >
        <Character name={character} size={compact ? 'md' : 'lg'} decorative className="loading-bob" />
        <Dots className="mt-4 text-muted" />
        <p className={`mt-3 font-extrabold text-ink ${compact ? 'text-[17px]' : 'text-xl'}`}>{title}</p>
        {sub ? <p className="mt-1 text-[14px] text-muted">{sub}</p> : null}
      </div>
    </div>
  )
}

/** 채팅에서 AI 답이 오기 전 「입력 중」 말풍선. 모양은 각 채팅의 AI 말풍선 클래스를 넘겨 맞춥니다. */
export function TypingBubble({ className = 'rounded-[14px_14px_14px_4px] bg-lav-t px-3 py-2.5' }: { className?: string }) {
  return (
    <div className={`step-in w-fit self-start text-muted ${className}`} role="status" aria-label="AI가 답을 쓰는 중">
      <Dots />
    </div>
  )
}

/**
 * 단계가 바뀔 때 본문을 살짝 올려 보여 줍니다(180ms, opacity 0.7부터 · transform).
 * stepKey가 바뀌면 다시 그립니다. 줄인 움직임 설정이면 효과 없음.
 */
export function StepFade({ stepKey, className = '', children }: { stepKey: string; className?: string; children: ReactNode }) {
  return (
    <div key={stepKey} className={`step-in ${className}`}>
      {children}
    </div>
  )
}

/**
 * 잠깐 기다렸다가 처리합니다. 기다리는 동안 다시 눌러도 무시합니다.
 * 로그는 run을 부르기 전에(클릭 시점에) 남기세요.
 */
export function usePending<K extends string = string>() {
  const [pending, setPending] = useState<K | null>(null)
  const busy = useRef(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  /** 이미 기다리는 중이면 false를 돌려주고 아무것도 하지 않습니다. */
  const run = useCallback((key: K, ms: number, done: () => void, before?: () => void) => {
    if (busy.current) return false
    busy.current = true
    before?.()
    setPending(key)
    timer.current = window.setTimeout(() => {
      timer.current = null
      busy.current = false
      setPending(null)
      done()
    }, ms)
    return true
  }, [])

  const isBusy = useCallback(() => busy.current, [])

  return { pending, run, isBusy }
}
