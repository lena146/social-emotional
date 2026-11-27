import { createContext, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AreaId } from '../data/mock.ts'

export type SourcePreviewState = {
  sentenceId: string
  recordId: string
  pinned: boolean
  anchor: HTMLElement
}

type SourceUi = {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  preview: SourcePreviewState | null
  openPreview: (next: SourcePreviewState) => void
  scheduleClose: () => void
  cancelClose: () => void
  closePreview: () => void
  compare: (recordId: string) => void
}

export const SourceUiContext = createContext<SourceUi | null>(null)

export function SourceUiProvider({
  selectedIds,
  areaById,
  onCompare,
  children,
}: {
  selectedIds: string[]
  areaById: Record<string, AreaId>
  onCompare: (recordId: string) => void
  children: ReactNode
}) {
  const [preview, setPreview] = useState<SourcePreviewState | null>(null)
  const closeTimer = useRef<number | null>(null)

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }, [])

  const closePreview = useCallback(() => {
    cancelClose()
    setPreview(null)
  }, [cancelClose])

  const scheduleClose = useCallback(() => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => {
      setPreview((current) => (current?.pinned ? current : null))
    }, 200)
  }, [cancelClose])

  const openPreview = useCallback(
    (next: SourcePreviewState) => {
      cancelClose()
      setPreview((current) => {
        if (current?.pinned && !next.pinned) return current
        return next
      })
    },
    [cancelClose],
  )

  const compare = useCallback(
    (recordId: string) => {
      onCompare(recordId)
    },
    [onCompare],
  )

  const value = useMemo(
    () => ({
      selectedIds,
      areaById,
      preview,
      openPreview,
      scheduleClose,
      cancelClose,
      closePreview,
      compare,
    }),
    [selectedIds, areaById, preview, openPreview, scheduleClose, cancelClose, closePreview, compare],
  )

  return <SourceUiContext.Provider value={value}>{children}</SourceUiContext.Provider>
}
