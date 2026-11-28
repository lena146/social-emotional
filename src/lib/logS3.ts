// 과업 #3(FF20) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다. (v0.3: AI와 대화하며 계획 다듬기)
const S3_LOG_KEY = 's3-log-v2'

export type S3Log = {
  chipRequests: number // 대화 칩을 눌러 요청한 수
  typedRequests: number // 직접 써서 요청한 수
  unmatched: number // 직접 쓴 요청 가운데 각본에 없어 되물은 수
  likes: number // 「좋아요」를 누른 수
  undos: number // 「되돌리기」를 누른 수
  swaps: number // 「다른 추천 · 바꾸기」를 누른 수
  confirmed: boolean // 계획 확정까지 갔는지
}

type Counter = Exclude<keyof S3Log, 'confirmed'>

const EMPTY: S3Log = { chipRequests: 0, typedRequests: 0, unmatched: 0, likes: 0, undos: 0, swaps: 0, confirmed: false }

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
      chipRequests: num(data.chipRequests),
      typedRequests: num(data.typedRequests),
      unmatched: num(data.unmatched),
      likes: num(data.likes),
      undos: num(data.undos),
      swaps: num(data.swaps),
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
  { label: '대화 칩으로 요청한 수', read: (log) => `${log.chipRequests}` },
  { label: '직접 써서 요청한 수', read: (log) => `${log.typedRequests}` },
  { label: '각본에 없어 되물은 수', read: (log) => `${log.unmatched}` },
  { label: '「좋아요」를 누른 수', read: (log) => `${log.likes}` },
  { label: '「되돌리기」를 누른 수', read: (log) => `${log.undos}` },
  { label: '다른 추천으로 바꾼 수', read: (log) => `${log.swaps}` },
  { label: '계획 확정', read: (log) => (log.confirmed ? '함' : '안 함') },
]
