// 과업 #3(FF20) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다. (v0.4: 학급 목표와 개별 목표 · 계획 세우기)
const S3_LOG_KEY = 's3-log-v3'

export type S3Log = {
  goalChanges: number // 학급 공동 목표를 바꿔 고른 수
  customGoals: number // 목표를 직접 쓴 수
  studentToggles: number // 개별 목표 학생 체크를 바꾼 수
  activityToggles: number // 반 전체 활동 체크를 바꾼 수
  adjustToggles: number // 개별 조정 체크를 바꾼 수
  libraryFinds: number // 「학급 자료실에서 더 찾기」를 누른 수
  resuggests: number // 「다시 제안받기」를 보낸 수
  materialViews: number // 「자료 ›」를 열어 본 수
  docEdits: number // 계획서 문장을 고친 수
  confirmed: boolean // 계획 확정까지 갔는지
}

type Counter = Exclude<keyof S3Log, 'confirmed'>

const EMPTY: S3Log = { goalChanges: 0, customGoals: 0, studentToggles: 0, activityToggles: 0, adjustToggles: 0, libraryFinds: 0, resuggests: 0, materialViews: 0, docEdits: 0, confirmed: false }

function num(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

export function loadS3Log(): S3Log {
  try {
    const raw = localStorage.getItem(S3_LOG_KEY)
    if (!raw) return { ...EMPTY }
    const data = JSON.parse(raw) as Partial<S3Log> | null
    if (!data || typeof data !== 'object') return { ...EMPTY }
    return {
      goalChanges: num(data.goalChanges),
      customGoals: num(data.customGoals),
      studentToggles: num(data.studentToggles),
      activityToggles: num(data.activityToggles),
      adjustToggles: num(data.adjustToggles),
      libraryFinds: num(data.libraryFinds),
      resuggests: num(data.resuggests),
      materialViews: num(data.materialViews),
      docEdits: num(data.docEdits),
      confirmed: data.confirmed === true,
    }
  } catch {
    return { ...EMPTY }
  }
}

function save(log: S3Log) {
  try {
    localStorage.setItem(S3_LOG_KEY, JSON.stringify(log))
  } catch {
    // 저장이 막혀도 화면은 계속 동작합니다.
  }
}

export function bumpS3(key: Counter) {
  const current = loadS3Log()
  save({ ...current, [key]: current[key] + 1 })
}

export function logS3Confirmed() {
  save({ ...loadS3Log(), confirmed: true })
}

/** 진행자 화면에 붙일 항목 */
export const S3_LOG_ITEMS: { label: string; read: (log: S3Log) => string }[] = [
  { label: '학급 목표를 바꿔 고른 수', read: (log) => `${log.goalChanges}` },
  { label: '목표를 직접 쓴 수', read: (log) => `${log.customGoals}` },
  { label: '개별 목표 학생 체크를 바꾼 수', read: (log) => `${log.studentToggles}` },
  { label: '반 전체 활동 체크를 바꾼 수', read: (log) => `${log.activityToggles}` },
  { label: '개별 조정 체크를 바꾼 수', read: (log) => `${log.adjustToggles}` },
  { label: '학급 자료실에서 더 찾은 수', read: (log) => `${log.libraryFinds}` },
  { label: '「다시 제안받기」를 보낸 수', read: (log) => `${log.resuggests}` },
  { label: '자료를 열어 본 수', read: (log) => `${log.materialViews}` },
  { label: '계획서 문장을 고친 수', read: (log) => `${log.docEdits}` },
  { label: '계획 확정', read: (log) => (log.confirmed ? '함' : '안 함') },
]
