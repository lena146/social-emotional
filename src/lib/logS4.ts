// 과업 #4(FF17) 진행자용 관찰 기록. 참여자 화면에는 보이지 않습니다.
const S4_LOG_KEY = 'sel-s4-log'

export type S4Log = {
  lookOpens: number // 「살펴볼 질문 보기」를 연 횟수
  firstWordEditsBeforeLook: number // 질문을 보기 전 첫마디를 고친 횟수
  firstWordEditsAfterLook: number // 질문을 본 뒤 첫마디를 고친 횟수
  lookAnswered: number // 살펴볼 질문에 답을 적은 수
  reflectAnswered: number // 돌아볼 질문에 답을 적은 수
  teacherQuestionSaved: boolean // 선생님께 물을 질문을 남겼는지
  teacherQuestionEdited: boolean // 남긴 질문이 AI 초안과 다른지
}

const EMPTY: S4Log = {
  lookOpens: 0,
  firstWordEditsBeforeLook: 0,
  firstWordEditsAfterLook: 0,
  lookAnswered: 0,
  reflectAnswered: 0,
  teacherQuestionSaved: false,
  teacherQuestionEdited: false,
}

function num(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

export function loadS4Log(): S4Log {
  try {
    const raw = localStorage.getItem(S4_LOG_KEY)
    if (!raw) return { ...EMPTY }
    const data = JSON.parse(raw) as Partial<S4Log> | null
    if (!data || typeof data !== 'object') return { ...EMPTY }
    return {
      lookOpens: num(data.lookOpens),
      firstWordEditsBeforeLook: num(data.firstWordEditsBeforeLook),
      firstWordEditsAfterLook: num(data.firstWordEditsAfterLook),
      lookAnswered: num(data.lookAnswered),
      reflectAnswered: num(data.reflectAnswered),
      teacherQuestionSaved: data.teacherQuestionSaved === true,
      teacherQuestionEdited: data.teacherQuestionEdited === true,
    }
  } catch {
    return { ...EMPTY }
  }
}

function update(change: (log: S4Log) => Partial<S4Log>) {
  const current = loadS4Log()
  try {
    localStorage.setItem(S4_LOG_KEY, JSON.stringify({ ...current, ...change(current) }))
  } catch {
    // 저장 공간을 쓸 수 없으면 기록을 건너뜁니다.
  }
}

export function recordLookOpen() {
  update((log) => ({ lookOpens: log.lookOpens + 1 }))
}

/** 첫마디 칸에서 내용을 바꾸고 칸을 벗어날 때마다 1회. */
export function recordFirstWordEdit(afterLook: boolean) {
  update((log) =>
    afterLook
      ? { firstWordEditsAfterLook: log.firstWordEditsAfterLook + 1 }
      : { firstWordEditsBeforeLook: log.firstWordEditsBeforeLook + 1 },
  )
}

export function recordLookAnswered(count: number) {
  update(() => ({ lookAnswered: count }))
}

export function recordReflectAnswered(count: number) {
  update(() => ({ reflectAnswered: count }))
}

export function recordTeacherQuestion(edited: boolean) {
  update(() => ({ teacherQuestionSaved: true, teacherQuestionEdited: edited }))
}

export function resetS4Log() {
  try {
    localStorage.removeItem(S4_LOG_KEY)
  } catch {
    // 무시
  }
}
