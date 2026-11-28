import type { ReactNode } from 'react'
import type { ParentTab } from '../app/nav.ts'
import AppTabs from './AppTabs.tsx'
import { useHiddenReset } from './hiddenReset.ts'
import PhoneHost from './PhoneHost.tsx'
import StatusBar from './StatusBar.tsx'

/**
 * 학부모 화면 틀. 데스크톱에서는 390px 폰 테두리 안에 보여 주고,
 * 실제 휴대폰처럼 좁은 화면(500px 이하)에서는 테두리 없이 화면 전체를 씁니다.
 */
export default function PhoneFrame({ children, tab }: { children: ReactNode; /** 주면 아래 탭 막대를 보여 줍니다. */ tab?: ParentTab }) {
  useHiddenReset()
  return (
    <div className="flex min-h-screen items-start justify-center bg-paper px-6 py-10 max-[500px]:block max-[500px]:min-h-0 max-[500px]:p-0">
      <div className="w-[430px] rounded-[28px] border border-line bg-paper p-2.5 max-[500px]:w-full max-[500px]:rounded-none max-[500px]:border-0 max-[500px]:p-0">
        <PhoneHost className="h-[min(844px,calc(100dvh-5rem))] w-[390px] overflow-hidden rounded-[18px] bg-paper max-[500px]:h-dvh max-[500px]:w-full max-[500px]:rounded-none">
          <div className="flex h-full flex-col">
            <StatusBar />
            <div className="min-h-0 flex-1">{children}</div>
            {tab ? <AppTabs current={tab} /> : null}
          </div>
        </PhoneHost>
      </div>
    </div>
  )
}
