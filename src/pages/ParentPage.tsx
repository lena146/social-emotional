import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { PERIOD, REPORT_SHARED_DATE } from '../data/mock.ts'
import { readParentReport } from '../lib/report.ts'
import type { SharedReport } from '../lib/storage.ts'
import { formatMonthDay } from '../lib/date.ts'
import ParentReport from '../parent/ParentReport.tsx'
import PhoneHost from '../parent/PhoneHost.tsx'

export default function ParentPage() {
  const [report, setReport] = useState<SharedReport>(() => readParentReport())
  const [opened, setOpened] = useState(false)

  function openReport() {
    setReport(readParentReport())
    setOpened(true)
  }

  return (
    <div className="flex min-h-screen items-start justify-center bg-paper px-6 py-10">
      <div className="w-[430px] rounded-[28px] border border-line bg-paper p-2.5">
        <PhoneHost className="h-[844px] w-[390px] overflow-hidden rounded-[18px] bg-paper">
          {opened ? (
            <ParentReport report={report} />
          ) : (
            <div className="flex h-full flex-col justify-center px-6 py-8">
              <article className="rounded-[18px] bg-card px-6 py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-point text-point-ink">
                  <FileText className="h-7 w-7" aria-hidden />
                </div>
                <h1 className="mt-5 text-2xl font-bold leading-snug text-ink">
                  {PERIOD.label} 사회정서학습 리포트
                </h1>
                <p className="mt-3 text-base leading-8 text-muted">
                  담임 선생님이 보냈습니다 · {formatMonthDay(REPORT_SHARED_DATE)}
                </p>
                <button
                  type="button"
                  onClick={openReport}
                  className="mt-6 w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
                >
                  리포트 열기
                </button>
              </article>
              <Link to="/" className="mt-8 text-center text-base font-medium text-accent underline">
                진행 화면으로 돌아가기
              </Link>
            </div>
          )}
        </PhoneHost>
      </div>
    </div>
  )
}
