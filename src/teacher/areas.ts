import type { AreaId } from '../data/mock.ts'

export const AREA_CLASS: Record<AreaId, { tag: string; bar: string; edge: string; ink: string }> = {
  mind: {
    tag: 'bg-area-mind text-area-mind-ink',
    bar: 'bg-bar-mind',
    edge: 'border-bar-mind',
    ink: 'text-area-mind-ink',
  },
  self: {
    tag: 'bg-area-self text-area-self-ink',
    bar: 'bg-bar-self',
    edge: 'border-bar-self',
    ink: 'text-area-self-ink',
  },
  relation: {
    tag: 'bg-area-relation text-area-relation-ink',
    bar: 'bg-bar-relation',
    edge: 'border-bar-relation',
    ink: 'text-area-relation-ink',
  },
  community: {
    tag: 'bg-area-community text-area-community-ink',
    bar: 'bg-bar-community',
    edge: 'border-bar-community',
    ink: 'text-area-community-ink',
  },
}
