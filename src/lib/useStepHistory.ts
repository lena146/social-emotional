import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * 화면 안 단계를 주소(?step=)에 함께 적어, 브라우저 뒤로가기·앞으로가기가 단계 단위로 움직이게 합니다.
 * - view: 지금 단계를 나타내는 문자열. 바뀌면 기록을 하나 쌓습니다(첫 맞춤은 덮어쓰기).
 * - apply: 뒤로/앞으로가기로 주소가 바뀌었을 때 그 단계로 옮기는 함수. 갈 수 없는 단계면 무시해도 됩니다.
 */
export function useStepHistory(view: string, apply: (view: string) => void) {
  const [params, setParams] = useSearchParams()
  const urlView = params.get('step')
  const synced = useRef<string | null | undefined>(undefined)
  const lastUrl = useRef(urlView)
  const applyRef = useRef(apply)
  applyRef.current = apply

  // 화면 쪽 단계가 바뀌면 주소에 적습니다.
  useEffect(() => {
    if (synced.current === view) return
    const first = synced.current === undefined
    synced.current = view
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set('step', view)
        return next
      },
      { replace: first },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])

  // 뒤로/앞으로가기로 주소가 바뀌면 화면을 맞춥니다.
  useEffect(() => {
    if (urlView === lastUrl.current) return
    lastUrl.current = urlView
    if (urlView === null || urlView === synced.current) return
    synced.current = urlView
    applyRef.current(urlView)
  }, [urlView])
}
