import { useEffect, useMemo, useRef, useState } from 'react'
import { AREAS, GUARDIANS, PERIOD, RECORDS, STUDENT, visibleSentences } from '../data/mock.ts'
import type { AreaId, HomeActivity, RecordType } from '../data/mock.ts'
import { saveS1TeacherLog } from '../lib/logS1Teacher.ts'
import { composeSharedReport, initialHomeActivities, initialTeacherNote } from '../lib/report.ts'
import { saveSharedReport } from '../lib/storage.ts'
import TaskEnd from '../lib/TaskEnd.tsx'
import { useStepHistory } from '../lib/useStepHistory.ts'
import DraftStep from '../teacher/DraftStep.tsx'
import EvidenceStep from '../teacher/EvidenceStep.tsx'
import RecordSelectStep, { selectionSummary } from '../teacher/RecordSelectStep.tsx'
import ShareStep from '../teacher/ShareStep.tsx'
import { SourcePreview } from '../teacher/SourceTags.tsx'
import { SourceUiProvider } from '../teacher/sourceUi.tsx'
import TeacherChrome, { type TeacherStep } from '../teacher/TeacherChrome.tsx'

/** 새로고침해도 작업이 남도록 교사 화면 상태를 저장합니다. 실험 초기화(localStorage.clear)로 함께 지워집니다. */
const DRAFT_KEY = 'sel-s1-teacher-draft'

type Saved = {
  step: TeacherStep
  draftReady: boolean
  sharedDone: boolean
  selectedIds: string[]
  areaById: Record<string, AreaId>
  confirmedIds: string[]
  sentenceText: Record<string, string>
  deletedIds: string[]
  teacherNote: string
  homeActivities: HomeActivity[]
  sharedOn: Record<string, boolean>
  guardianOn: Record<string, boolean>
}

const AREA_IDS = new Set<string>(AREAS.map((area) => area.id))
const RECORD_IDS = new Set(RECORDS.map((record) => record.id))

function initialState(): Saved {
  return {
    step: 1,
    draftReady: false,
    sharedDone: false,
    selectedIds: RECORDS.map((record) => record.id),
    areaById: Object.fromEntries(RECORDS.map((record) => [record.id, record.aiSuggestedArea])),
    confirmedIds: [],
    sentenceText: {},
    deletedIds: [],
    teacherNote: initialTeacherNote,
    homeActivities: initialHomeActivities(),
    sharedOn: Object.fromEntries(RECORDS.map((record) => [record.id, record.shareDefault])),
    guardianOn: Object.fromEntries(GUARDIANS.map((guardian) => [guardian.id, guardian.checked])),
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function loadSaved(): Saved {
  const base = initialState()
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return base
    const data = JSON.parse(raw) as Partial<Saved>
    if (!data || typeof data !== 'object') return base
    const areaById = { ...base.areaById }
    if (data.areaById && typeof data.areaById === 'object') {
      for (const [id, area] of Object.entries(data.areaById)) {
        if (RECORD_IDS.has(id) && AREA_IDS.has(area)) areaById[id] = area
      }
    }
    const draftReady = data.draftReady === true
    const step = [1, 2, 3, 4].includes(Number(data.step)) && draftReady ? (Number(data.step) as TeacherStep) : 1
    return {
      step,
      draftReady,
      sharedDone: data.sharedDone === true && step === 4,
      selectedIds: isStringArray(data.selectedIds) ? data.selectedIds.filter((id) => RECORD_IDS.has(id)) : base.selectedIds,
      areaById,
      confirmedIds: isStringArray(data.confirmedIds) ? data.confirmedIds : base.confirmedIds,
      sentenceText:
        data.sentenceText && typeof data.sentenceText === 'object' ? data.sentenceText : base.sentenceText,
      deletedIds: isStringArray(data.deletedIds) ? data.deletedIds : base.deletedIds,
      teacherNote: typeof data.teacherNote === 'string' ? data.teacherNote : base.teacherNote,
      homeActivities:
        Array.isArray(data.homeActivities) && data.homeActivities.length === base.homeActivities.length
          ? data.homeActivities
          : base.homeActivities,
      sharedOn: data.sharedOn && typeof data.sharedOn === 'object' ? { ...base.sharedOn, ...data.sharedOn } : base.sharedOn,
      guardianOn:
        data.guardianOn && typeof data.guardianOn === 'object' ? { ...base.guardianOn, ...data.guardianOn } : base.guardianOn,
    }
  } catch {
    return base
  }
}

export default function TeacherPage() {
  const [saved] = useState(loadSaved)
  const [step, setStepRaw] = useState<TeacherStep>(saved.step)
  const [draftReady, setDraftReady] = useState(saved.draftReady)
  const [generating, setGenerating] = useState(false)
  const [sharedDone, setSharedDone] = useState(saved.sharedDone)
  const [selectedIds, setSelectedIds] = useState<string[]>(saved.selectedIds)
  const [areaById, setAreaById] = useState<Record<string, AreaId>>(saved.areaById)
  const [confirmedIds, setConfirmedIds] = useState<string[]>(saved.confirmedIds)
  const [typeFilter, setTypeFilter] = useState<'all' | RecordType>('all')
  const [areaFilter, setAreaFilter] = useState<'all' | AreaId>('all')
  const [sentenceText, setSentenceText] = useState<Record<string, string>>(saved.sentenceText)
  const [deletedIds, setDeletedIds] = useState<string[]>(saved.deletedIds)
  const [teacherNote, setTeacherNote] = useState(saved.teacherNote)
  const [homeActivities, setHomeActivities] = useState<HomeActivity[]>(saved.homeActivities)
  const [sharedOn, setSharedOn] = useState<Record<string, boolean>>(saved.sharedOn)
  const [guardianOn, setGuardianOn] = useState<Record<string, boolean>>(saved.guardianOn)
  const [focusRecordId, setFocusRecordId] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    const snapshot: Saved = {
      step,
      draftReady,
      sharedDone,
      selectedIds,
      areaById,
      confirmedIds,
      sentenceText,
      deletedIds,
      teacherNote,
      homeActivities,
      sharedOn,
      guardianOn,
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(snapshot))
    } catch {
      // 저장할 수 없어도 화면은 그대로 씁니다.
    }
  }, [step, draftReady, sharedDone, selectedIds, areaById, confirmedIds, sentenceText, deletedIds, teacherNote, homeActivities, sharedOn, guardianOn])

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step, sharedDone])

  // 브라우저 뒤로가기·앞으로가기를 단계 이동으로 받습니다. 공유를 마친 화면은 'done'.
  useStepHistory(sharedDone ? 'done' : String(step), (view) => {
    if (view === 'done') return
    const next = Number(view)
    if (next === 4) setSharedDone(false)
    if (next === 1 || (draftReady && [2, 3, 4].includes(next))) setStep(next as TeacherStep)
  })

  const summary = selectionSummary(selectedIds, areaById)
  const unconfirmedCount = selectedIds.filter((id) => !confirmedIds.includes(id)).length

  function setStep(next: TeacherStep) {
    if (generating) return
    // 공유한 뒤 다른 단계로 가서 고치면, 다시 공유하도록 완료 상태를 풉니다.
    if (next !== 4) setSharedDone(false)
    if (next !== 3) setFocusRecordId(null)
    setStepRaw(next)
  }

  function toggleRecord(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  function changeArea(id: string, area: AreaId) {
    setAreaById((current) => ({ ...current, [id]: area }))
    setConfirmedIds((current) => (current.includes(id) ? current : [...current, id]))
  }

  function confirmAll() {
    setConfirmedIds(RECORDS.map((record) => record.id))
  }

  function createDraft() {
    if (selectedIds.length === 0 || generating) return
    setGenerating(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setGenerating(false)
      setDraftReady(true)
      setStepRaw(2)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIds, sharedIds.join('|'), areaById, sentenceText, deletedIds, homeActivities, teacherNote],
  )
  const guardianCount = GUARDIANS.filter((guardian) => guardianOn[guardian.id]).length
  const canShare = guardianCount > 0 && preview.sentences.length > 0

  function shareReport() {
    if (!canShare || sharedDone) return
    saveSharedReport(preview)
    const picked = new Set(selectedIds)
    const confirmedPicked = confirmedIds.filter((id) => picked.has(id))
    const visible = visibleSentences(selectedIds)
    saveS1TeacherLog({
      selectedRecords: selectedIds.length,
      aiAreaKept: confirmedPicked.filter((id) => areaById[id] === RECORDS.find((r) => r.id === id)?.aiSuggestedArea).length,
      aiAreaChanged: confirmedPicked.filter((id) => areaById[id] !== RECORDS.find((r) => r.id === id)?.aiSuggestedArea).length,
      editedSentences: visible.filter((s) => sentenceText[s.id] !== undefined && sentenceText[s.id] !== s.text).length,
      deletedSentences: visible.filter((s) => deletedIds.includes(s.id)).length,
      hiddenRecords: selectedIds.filter((id) => !sharedOn[id]).length,
      sharedAt: new Date().toISOString(),
    })
    setSharedDone(true)
  }

  const who = `${STUDENT.name} 학생 · ${PERIOD.label}`
  const bar = (() => {
    if (generating) return null
    if (step === 1) {
      return (
        <StepBar
          title={`${who} 기록 선택`}
          hint={`리포트에 담을 기록을 고르고 AI가 붙인 영역을 확인하세요 · ${summary.total}건 선택`}
          primary={{ label: draftReady ? '초안 다시 만들기' : '리포트 초안 만들기', onClick: createDraft, disabled: selectedIds.length === 0 }}
        />
      )
    }
    if (step === 2) {
      return (
        <StepBar
          title={`${who} 리포트 초안`}
          hint="AI가 만든 초안입니다. 문장 아래 출처를 누르면 기록 원문이 열립니다."
          onBack={() => setStep(1)}
          primary={{ label: '출처 확인·수정', onClick: () => setStep(3) }}
        />
      )
    }
    if (step === 3) {
      return (
        <StepBar
          title={`${who} 출처 확인·수정`}
          hint="문장을 눌러 출처 기록과 비교하고, 기록과 맞게 고쳐 주세요."
          onBack={() => setStep(2)}
          primary={{ label: '공유 준비', onClick: () => setStep(4) }}
        />
      )
    }
    if (sharedDone) return null
    return (
      <StepBar
        title={`${who} 리포트 공유`}
        hint={
          guardianCount === 0
            ? '받는 사람을 한 명 이상 골라 주세요.'
            : preview.sentences.length === 0
              ? '학부모에게 보일 문장이 없습니다.'
              : '학부모에게는 미리보기 화면만 보입니다. 확인하고 공유해 주세요.'
        }
        onBack={() => setStep(3)}
        primary={{ label: '학부모에게 공유하기', onClick: shareReport, disabled: !canShare }}
      />
    )
  })()

  return (
    <TeacherChrome step={step} draftReady={draftReady} onStep={setStep} footer={null}>
      <SourceUiProvider
        selectedIds={selectedIds}
        areaById={areaById}
        onCompare={(recordId) => {
          setFocusRecordId(recordId)
          setStepRaw(3)
          setSharedDone(false)
        }}
      >
        <SourcePreview />
        {bar}
        {generating ? (
          <p className="py-24 text-center text-xl font-semibold text-ink" role="status">
            선택한 기록 {selectedIds.length}건으로 초안을 만들고 있습니다…
          </p>
        ) : step === 1 ? (
          <RecordSelectStep
            selectedIds={selectedIds}
            areaById={areaById}
            confirmedIds={confirmedIds}
            typeFilter={typeFilter}
            areaFilter={areaFilter}
            onTypeFilter={setTypeFilter}
            onAreaFilter={setAreaFilter}
            onToggle={toggleRecord}
            onArea={changeArea}
            onConfirmAll={confirmAll}
          />
        ) : step === 2 ? (
          <DraftStep selectedIds={selectedIds} sentenceText={sentenceText} deletedIds={deletedIds} />
        ) : step === 3 ? (
          <EvidenceStep
            selectedIds={selectedIds}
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
          <section className="space-y-4 rounded-[18px] bg-card p-6 md:p-8">
            <h1 className="text-2xl font-bold text-ink">공유했습니다</h1>
            <p className="text-base text-muted">
              {STUDENT.name} 학생의 {PERIOD.label} 리포트를 보호자 {guardianCount}명에게 보냈습니다.
            </p>
            <TaskEnd current="/new/teacher" />
          </section>
        ) : (
          <ShareStep
            selectedIds={selectedIds}
            sharedOn={sharedOn}
            guardianOn={guardianOn}
            unconfirmedCount={unconfirmedCount}
            preview={preview}
            onShared={(id, on) => setSharedOn((current) => ({ ...current, [id]: on }))}
            onGuardian={(id, on) => setGuardianOn((current) => ({ ...current, [id]: on }))}
            onGoConfirm={() => setStep(1)}
          />
        )}
      </SourceUiProvider>
    </TeacherChrome>
  )
}

/** 단계 제목·안내 한 줄·행동 버튼을 한 줄에 둡니다. 화면 위에 붙어 따라오므로 본문 아래쪽을 가리지 않습니다. */
function StepBar({
  title,
  hint,
  onBack,
  primary,
}: {
  title: string
  hint: string
  onBack?: () => void
  primary: { label: string; onClick: () => void; disabled?: boolean }
}) {
  return (
    <div className="z-30 mb-6 flex items-center justify-between gap-6 bg-paper px-1 lg:sticky lg:top-20 lg:-mt-6 lg:pt-6 lg:pb-4">
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-ink md:text-2xl">{title}</h1>
        <p className="text-base text-muted">{hint}</p>
      </div>
      {/* 1023px 이하에서는 버튼을 화면 아래 고정 바로 옮깁니다. */}
      <div className="flex shrink-0 items-center gap-2 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:justify-end max-lg:border-t max-lg:border-paper max-lg:bg-card max-lg:px-4 max-lg:py-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-5 py-2.5 text-base font-semibold text-muted hover:bg-card"
          >
            이전
          </button>
        ) : null}
        <button
          type="button"
          disabled={primary.disabled}
          onClick={primary.onClick}
          className="rounded-full bg-action px-6 py-3 text-base font-bold text-on-action disabled:opacity-50"
        >
          {primary.label}
        </button>
      </div>
    </div>
  )
}
