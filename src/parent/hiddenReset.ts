import { useEffect } from 'react'

/**
 * 숨은 초기화(검수용, 화면에 안내 없음).
 * data-reset-tap 이 붙은 곳(폰 틀 상단 표시줄의 와이파이, 각 화면 머리 제목)을 3초 안에 5번 누르면
 * 주소 끝 ?reset 과 같이 이 기기에 저장된 진행 내용을 모두 지우고 첫 화면으로 다시 엽니다.
 * 머리 안의 뒤로 버튼·링크를 누른 것은 세지 않습니다.
 */
const TAPS = 5
const WINDOW_MS = 3000

// 화면이 바뀌어 폰 틀이 다시 그려져도 이어서 세도록 모듈에 둡니다.
let taps: number[] = []
let listeners = 0

function onClick(event: MouseEvent) {
  const target = event.target as Element | null
  const marked = target?.closest?.('[data-reset-tap]')
  if (!marked) return
  const control = target!.closest('a, button, input, textarea, select, label')
  if (control && control !== marked && marked.contains(control)) return

  const now = Date.now()
  taps = [...taps.filter((time) => now - time < WINDOW_MS), now]
  if (taps.length < TAPS) return
  taps = []
  try {
    localStorage.clear()
  } catch {
    // 저장소를 쓸 수 없는 환경은 그대로 둡니다.
  }
  window.location.replace(import.meta.env.BASE_URL)
}

export function useHiddenReset() {
  useEffect(() => {
    if (listeners === 0) document.addEventListener('click', onClick, true)
    listeners += 1
    return () => {
      listeners -= 1
      if (listeners === 0) document.removeEventListener('click', onClick, true)
    }
  }, [])
}
