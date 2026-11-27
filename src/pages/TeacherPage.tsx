import { useMemo, useState, type ReactNode } from 'react'
import { AREAS, GUARDIANS, PERIOD, RECORDS, STUDENT } from '../data/mock.ts'
import type { AreaId, HomeActivity, RecordType } from '../data/mock.ts'
import { composeSharedReport, initialHomeActivities, initialTeacherNote } from '../lib/report.ts'
import { saveSharedReport } from '../lib/storage.ts'
import DraftStep from '../teacher/DraftStep.tsx'
import EvidenceStep from '../teacher/EvidenceStep.tsx'
import RecordSelectStep, { selectionSummary } from '../teacher/RecordSelectStep.tsx'
import ShareStep from '../teacher/ShareStep.tsx'
import { SourcePreview } from '../teacher/SourceTags.tsx'
import { SourceUiProvider } from '../teacher/sourceUi.tsx'
import TeacherChrome, { type TeacherStep } from '../teacher/TeacherChrome.tsx'

export default function TeacherPage() {
  const [step, setStep] = useState<TeacherStep>(1)
  const [draftReady, setDraftReady] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [sharedDone, setSharedDone] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>(RECORDS.map((record) => record.id))
  const [areaById, setAreaById] = useState<Record<string, AreaId>>(() =>
    Object.fromEntries(RECORDS.map((record) => [record.id, record.aiSuggestedArea])),
  )
  const [confirmedIds, setConfirmedIds] = useState<string[]>([])
  const [typeFilter, setTypeFilter] = useState<'all' | RecordType>('all')
  const [areaFilter, setAreaFilter] = useState<'all' | AreaId>('all')
  const [onlySelected, setOnlySelected] = useState(false)
  const [sentenceText, setSentenceText] = useState<Record<string, string>>({})
  const [deletedIds, setDeletedIds] = useState<string[]>([])
  const [teacherNote, setTeacherNote] = useState(initialTeacherNote)
  const [homeActivities, setHomeActivities] = useState<HomeActivity[]>(initialHomeActivities)
  const [sharedOn, setSharedOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(RECORDS.map((record) => [record.id, record.shareDefault])),
  )
  const [guardianOn, setGuardianOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(GUARDIANS.map((guardian) => [guardian.id, guardian.checked])),
  )
  const [focusRecordId, setFocusRecordId] = useState<string | null>(null)

  const summary = selectionSummary(selectedIds, areaById)

  function toggleRecord(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  function changeArea(id: string, area: AreaId) {
    setAreaById((current) => ({ ...current, [id]: area }))
    setConfirmedIds((current) => current.filter((item) => item !== id))
  }

  function confirmArea(id: string) {
    setConfirmedIds((current) => (current.includes(id) ? current : [...current, id]))
  }

  function createDraft() {
    if (selectedIds.length === 0 || generating) return
    setGenerating(true)
    window.setTimeout(() => {
      setGenerating(false)
      setDraftReady(true)
      setStep(2)
    }, 2000)
  }

  function updateHomeActivity(id: string, patch: Partial<Pick<HomeActivity, 'title' | 'how' | 'why'>>) {
    setHomeActivities((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const sharedIds = RECORDS.filter((record) => sharedOn[record.id]).map((record) => record.id)
  const preview = useMemo(
    () =>
      composeSharedReport({
        selectedIds,
        sharedIds,
        areaById,
        sentenceText,
        deletedIds,
        homeActivities,
        teacherNote,
      }),
    [selectedIds, sharedIds.join('|'), areaById, sentenceText, deletedIds, homeActivities, teacherNote],
  )

  function shareReport() {
    saveSharedReport(preview)
    setSharedDone(true)
  }

  const footer =
    step === 1 ? (
      <TeacherFooter>
        <div>
          <p className="text-base font-semibold text-ink">선택된 기록 {summary.total}건</p>
          <p className="text-base text-muted">
            {AREAS.map((area) => `${area.label} ${summary.counts[area.id]}`).join(' · ')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft"
          >
            선택 초기화
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0 || generating}
            onClick={createDraft}
            className="rounded-full bg-action px-6 py-3 text-base font-bold text-on-action disabled:opacity-50"
          >
            {generating ? '초안 생성 중…' : '리포트 초안 만들기'}
          </button>
        </div>
      </TeacherFooter>
    ) : step === 2 ? (
      <TeacherFooter>
        <p className="text-base text-muted">선택한 기록 {summary.total}건으로 만든 초안입니다.</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft"
          >
            이전 (기록 선택)
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className="rounded-full bg-action px-5 py-2.5 text-base font-bold text-on-action"
          >
            다음: 출처 확인·수정
          </button>
        </div>
      </TeacherFooter>
    ) : step === 3 ? (
      <TeacherFooter>
        <p className="text-base text-muted">문장, 담임의 설명, 집에서 해 볼 활동을 확인합니다.</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft"
          >
            이전 (리포트 초안)
          </button>
          <button
            type="button"
            onClick={() => setStep(4)}
            className="rounded-full bg-action px-5 py-2.5 text-base font-bold text-on-action"
          >
            다음: 공유
          </button>
        </div>
      </TeacherFooter>
    ) : (
      <TeacherFooter>
        <p className="text-base text-muted">
          {sharedDone ? '학부모 화면에 반영했습니다.' : '공개할 출처와 수신자를 확인합니다.'}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSharedDone(false)
              setStep(3)
            }}
            className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-soft"
          >
            이전 (출처 확인·수정)
          </button>
          {sharedDone ? null : (
            <button
              type="button"
              onClick={shareReport}
              className="rounded-full bg-action px-6 py-3 text-base font-bold text-on-action"
            >
              공유하기
            </button>
          )}
        </div>
      </TeacherFooter>
    )

  return (
    <TeacherChrome step={step} draftReady={draftReady} onStep={setStep} footer={footer}>
      <SourceUiProvider
        selectedIds={selectedIds}
        areaById={areaById}
        onCompare={(recordId) => {
          setFocusRecordId(recordId)
          setStep(3)
        }}
      >
        <SourcePreview />
      {generating ? (
        <p className="py-24 text-center text-xl font-semibold text-ink" role="status">
          초안 생성 중…
        </p>
      ) : step === 1 ? (
        <RecordSelectStep
          selectedIds={selectedIds}
          areaById={areaById}
          confirmedIds={confirmedIds}
          typeFilter={typeFilter}
          areaFilter={areaFilter}
          onlySelected={onlySelected}
          onTypeFilter={setTypeFilter}
          onAreaFilter={setAreaFilter}
          onOnlySelected={setOnlySelected}
          onToggle={toggleRecord}
          onArea={changeArea}
          onConfirm={confirmArea}
        />
      ) : step === 2 ? (
        <DraftStep selectedIds={selectedIds} />
      ) : step === 3 ? (
        <EvidenceStep
          selectedIds={selectedIds}
          areaById={areaById}
          sentenceText={sentenceText}
          deletedIds={deletedIds}
          teacherNote={teacherNote}
          homeActivities={homeActivities}
          onSentenceText={(id, text) => setSentenceText((current) => ({ ...current, [id]: text }))}
          onDelete={(id) => setDeletedIds((current) => (current.includes(id) ? current : [...current, id]))}
          onRestore={(id) => setDeletedIds((current) => current.filter((item) => item !== id))}
          onTeacherNote={setTeacherNote}
          onHomeActivity={updateHomeActivity}
          focusRecordId={focusRecordId}
          onFocusRecord={setFocusRecordId}
        />
      ) : sharedDone ? (
        <section className="rounded-[18px] bg-card p-8">
          <h1 className="text-2xl font-bold text-ink">공유했습니다</h1>
          <p className="mt-3 text-base leading-8 text-muted">
            {STUDENT.name} 학생의 {PERIOD.label} 리포트를 저장했습니다. 학부모 화면을 새로 열면 수정한
            문장, 담임의 설명, 집에서 해 볼 활동, 공개한 출처가 반영됩니다.
          </p>
        </section>
      ) : (
        <ShareStep
          selectedIds={selectedIds}
          areaById={areaById}
          sharedOn={sharedOn}
          guardianOn={guardianOn}
          preview={preview}
          onShared={(id, on) => setSharedOn((current) => ({ ...current, [id]: on }))}
          onGuardian={(id, on) => setGuardianOn((current) => ({ ...current, [id]: on }))}
        />
      )}
      </SourceUiProvider>
    </TeacherChrome>
  )
}

function TeacherFooter({ children }: { children: ReactNode }) {
  return (
    <footer
      className="fixed bottom-0 z-40 flex items-center justify-between gap-4 border-t border-paper bg-card px-8 py-4"
      style={{ width: 1280, left: '50%', transform: 'translateX(-50%)' }}
    >
      {children}
    </footer>
  )
}
