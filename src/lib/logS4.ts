// 과업 #4(FF17) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다. (v0.3: 얼굴 4개 반응 + 달력 돌아보기)
const S4_LOG_KEY = 'sel-s4-log-v2'

export type S4Log = {
  scene: string // 고른 실천 장면
  reaction: string // 남긴 반응
  childWords: boolean // 아이가 한 말 한 줄을 적었는지
  reflectAnswered: boolean // 돌아볼 질문에 답했는지
  picks: number // AI 정리 후보 가운데 고른 수
  nextSwaps: number // 다음 주 실천 「바꾸기」를 누른 수
  teacherQuestionSaved: boolean // 선생님께 물을 질문을 남겼는지
  finished: boolean // 「이대로 정하기」까지 갔는지
}

const EMPTY: S4Log = { scene: '', reaction: '', childWords: false, reflectAnswered: false, picks: 0, nextSwaps: 0, teacherQuestionSaved: false, finished: false }

function num(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

export function loadS4Log(): S4Log {
  try {
    const raw = localStorage.getItem(S4_LOG_KEY)
    if (!raw) return { ...EMPTY }
    const data = JSON.parse(raw) as Partial<S4Log> | null
    if (!data || typeof data !== 'object') return { ...EMPTY }
    return {
      scene: typeof data.scene === 'string' ? data.scene : '',
      reaction: typeof data.reaction === 'string' ? data.reaction : '',
      childWords: data.childWords === true,
      reflectAnswered: data.reflectAnswered === true,
      picks: num(data.picks),
      nextSwaps: num(data.nextSwaps),
      teacherQuestionSaved: data.teacherQuestionSaved === true,
      finished: data.finished === true,
    }
  } catch {
    return { ...EMPTY }
  }
}

export function updateS4Log(change: (log: S4Log) => Partial<S4Log>) {
  const current = loadS4Log()
  try {
    localStorage.setItem(S4_LOG_KEY, JSON.stringify({ ...current, ...change(current) }))
  } catch {
    // 저장 공간을 쓸 수 없으면 기록을 건너뜁니다.
  }
}

function yesNo(value: boolean) {
  return value ? '예' : '아니요'
}

/** 진행자 화면에 붙일 항목 */
export const S4_LOG_ITEMS: { label: string; read: (log: S4Log) => string }[] = [
  { label: '고른 실천 장면', read: (log) => log.scene || '-' },
  { label: '남긴 반응', read: (log) => log.reaction || '-' },
  { label: '아이가 한 말을 적음', read: (log) => yesNo(log.childWords) },
  { label: '돌아볼 질문에 답함', read: (log) => yesNo(log.reflectAnswered) },
  { label: 'AI 정리 후보에서 고른 수', read: (log) => `${log.picks}` },
  { label: '다음 주 실천 「바꾸기」 수', read: (log) => `${log.nextSwaps}` },
  { label: '선생님께 질문을 남김', read: (log) => yesNo(log.teacherQuestionSaved) },
  { label: '다음 정하기까지 마침', read: (log) => yesNo(log.finished) },
]
