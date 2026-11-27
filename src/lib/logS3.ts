// 과업 #3(FF20) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다.
const S3_LOG_KEY = 's3-log'

export type S3Log = {
  edits: number // AI 초안 항목을 고친 수
  deletes: number // 삭제한 수
  adds: number // 직접 추가한 수
  moves: number // 세 칸 사이에서 옮긴 수
  sourceOpens: number // 출처 태그를 누른 수
  confirmed: boolean // 준비 확정까지 갔는지
}

const EMPTY: S3Log = { edits: 0, deletes: 0, adds: 0, moves: 0, sourceOpens: 0, confirmed: false }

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
      edits: num(data.edits),
      deletes: num(data.deletes),
      adds: num(data.adds),
      moves: num(data.moves),
      sourceOpens: num(data.sourceOpens),
      confirmed: data.confirmed === true,
    }
  } catch {
    return { ...EMPTY }
  }
}

function bump(key: Exclude<keyof S3Log, 'confirmed'>) {
  const current = loadS3Log()
  try {
    localStorage.setItem(S3_LOG_KEY, JSON.stringify({ ...current, [key]: current[key] + 1 }))
  } catch {
    // 저장이 막혀도 화면은 계속 동작합니다.
  }
}

export const logS3Edit = () => bump('edits')
export const logS3Delete = () => bump('deletes')
export const logS3Add = () => bump('adds')
export const logS3Move = () => bump('moves')
export const logS3SourceOpen = () => bump('sourceOpens')

export function logS3Confirmed() {
  try {
    localStorage.setItem(S3_LOG_KEY, JSON.stringify({ ...loadS3Log(), confirmed: true }))
  } catch {
    // 무시
  }
}

/** 진행자 화면에 붙일 항목 */
export const S3_LOG_ITEMS: { label: string; read: (log: S3Log) => string }[] = [
  { label: 'AI 초안 항목을 고친 수', read: (log) => `${log.edits}` },
  { label: '삭제한 수', read: (log) => `${log.deletes}` },
  { label: '직접 추가한 수', read: (log) => `${log.adds}` },
  { label: '세 칸 사이에서 옮긴 수', read: (log) => `${log.moves}` },
  { label: '출처 태그를 연 횟수', read: (log) => `${log.sourceOpens}` },
  { label: '준비 확정', read: (log) => (log.confirmed ? '함' : '안 함') },
]
