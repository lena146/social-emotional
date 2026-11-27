import { ArrowLeftRight, CircleQuestionMark, Equal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { HomeView } from '../data/mockS2.ts'

// 비슷함·다름·모름은 색이 아니라 아이콘 모양으로만 구분합니다 (세 아이콘 모두 같은 강조색).
export const HOME_VIEW_ICON: Record<HomeView, LucideIcon> = {
  similar: Equal,
  different: ArrowLeftRight,
  unsure: CircleQuestionMark,
}

export const HOME_VIEWS: HomeView[] = ['similar', 'different', 'unsure']
