import { FileText, Leaf, MessageCircle } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { PARENT_TABS, type ParentTab } from '../app/nav.ts'

const ICON = { report: FileText, counsel: MessageCircle, practice: Leaf } as const

/** 학부모 앱 아래 탭 막대. 각 일의 첫 화면·마친 화면에서만 보입니다(진행 중인 단계에서는 숨김). */
export default function AppTabs({ current }: { current: ParentTab }) {
  return (
    <nav aria-label="앱 메뉴" className="grid shrink-0 grid-cols-3 border-t border-line bg-white px-2 pt-2 pb-3">
      {PARENT_TABS.map((tab) => {
        const Icon = ICON[tab.key]
        const on = tab.key === current
        return (
          <NavLink
            key={tab.key}
            to={tab.to}
            aria-current={on ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11.5px] focus-visible:outline-2 focus-visible:outline-accent ${
              on ? 'font-extrabold text-ink' : 'font-semibold text-muted'
            }`}
          >
            <Icon className="size-[22px]" strokeWidth={on ? 2.2 : 1.8} aria-hidden />
            {tab.label}
          </NavLink>
        )
      })}
    </nav>
  )
}
