import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PhoneHostContext } from './PhoneHost.tsx'

/**
 * 폰 화면 전체(아래 탭 막대까지)를 덮는 층. 컴퓨터에서 보이는 상단 표시줄(h-9)은 덮지 않습니다.
 * 폰 틀(PhoneHost) 밖에서 쓰이면 제자리에서 부모를 덮습니다.
 */
export default function PhoneOverlay({ layer, children }: { layer: 'z-10' | 'z-30'; children: ReactNode }) {
  const host = useContext(PhoneHostContext)
  const body = <div className={`absolute inset-x-0 bottom-0 ${host ? 'top-9 max-[500px]:top-0' : 'top-0'} ${layer}`}>{children}</div>
  return host ? createPortal(body, host) : body
}
