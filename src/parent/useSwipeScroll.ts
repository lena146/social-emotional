import { useEffect, useRef } from 'react'

/**
 * 옆으로 넘기는 카드 줄(가로 스크롤)을 컴퓨터에서 마우스로 끌어 넘기게 합니다.
 * - 휴대폰 손가락 넘기기와 트랙패드·가로 휠은 브라우저 기본 스크롤을 그대로 씁니다(손대지 않음).
 * - 마우스로 끌면 카드 줄이 따라 움직이고, 놓으면 끈 방향의 가까운 카드에 맞춥니다.
 *   끈 뒤에는 카드 안 버튼이 눌리지 않습니다.
 * step은 카드 하나의 폭 + 간격(px)입니다.
 */
export function useSwipeScroll<T extends HTMLElement>(step: number) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    function snapTo(left: number) {
      if (!el) return
      const max = el.scrollWidth - el.clientWidth
      const target = Math.max(0, Math.min(max, Math.round(left / step) * step))
      el.style.scrollSnapType = ''
      el.scrollTo({ left: target, behavior: 'smooth' })
    }

    // ---- 마우스: 끌어서 넘기기 ----
    let drag: { x: number; left: number; moved: boolean; id: number } | null = null
    let swallowClick = false

    function onPointerDown(event: PointerEvent) {
      if (!el || event.pointerType !== 'mouse' || event.button !== 0) return
      drag = { x: event.clientX, left: el.scrollLeft, moved: false, id: event.pointerId }
    }

    function onPointerMove(event: PointerEvent) {
      if (!el || !drag || event.pointerId !== drag.id) return
      const dx = event.clientX - drag.x
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true
        el.style.scrollSnapType = 'none'
        el.style.cursor = 'grabbing'
        el.setPointerCapture(drag.id)
      }
      if (drag.moved) {
        event.preventDefault()
        el.scrollLeft = drag.left - dx
      }
    }

    function onPointerUp(event: PointerEvent) {
      if (!el || !drag || event.pointerId !== drag.id) return
      if (drag.moved) {
        swallowClick = true
        el.style.cursor = ''
        if (el.hasPointerCapture(drag.id)) el.releasePointerCapture(drag.id)
        // 조금만 끌어도 끈 방향의 다음 카드로 넘어가게 합니다.
        const dx = event.clientX - drag.x
        const base = Math.round(drag.left / step) * step
        snapTo(Math.abs(dx) > step / 5 ? base - Math.sign(dx) * step : base)
      }
      drag = null
    }

    function onClick(event: MouseEvent) {
      if (!swallowClick) return
      swallowClick = false
      event.preventDefault()
      event.stopPropagation()
    }

    function onDragStart(event: DragEvent) {
      event.preventDefault()
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)
    el.addEventListener('click', onClick, true)
    el.addEventListener('dragstart', onDragStart)
    return () => {
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)
      el.removeEventListener('click', onClick, true)
      el.removeEventListener('dragstart', onDragStart)
    }
  }, [step])

  return ref
}
