import type { ReactNode } from 'react'
import { logS3SourceOpen } from '../lib/logS3.ts'
import { SentenceSources } from '../teacher/SourceTags.tsx'

/** S1 출처 태그를 그대로 쓰고, 태그를 누른 횟수만 S3 기록에 더합니다. */
export function S3Sources({
  id,
  recordIds,
  className,
  children,
}: {
  id: string
  recordIds: string[]
  className?: string
  children: ReactNode
}) {
  if (recordIds.length === 0) {
    return (
      <div className={className}>
        {children}
        <p className="mt-2 text-[13px] text-muted">직접 추가</p>
      </div>
    )
  }
  return (
    <div
      onClickCapture={(event) => {
        const target = event.target
        if (target instanceof Element && target.closest('[data-source-tag]')) logS3SourceOpen()
      }}
    >
      <SentenceSources sentenceId={`s3-${id}`} evidenceIds={recordIds} className={className}>
        {children}
      </SentenceSources>
    </div>
  )
}
