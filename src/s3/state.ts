import { COLUMN_ORDER, EMPTY_CONDITIONS, type Conditions, type SupportItem } from '../data/mockS3.ts'

const S3_STATE_KEY = 's3-teacher'

export type S3Step = 1 | 2 | 3

/** 화면에 놓인 항목. AI 초안에 교사가 손댄 흔적을 함께 둡니다. */
export type S3Item = SupportItem & {
  edited: boolean
  added: boolean
  deleted: boolean
  moved: boolean
}

export type S3State = {
  v: 1
  step: S3Step
  conditions: Conditions
  memo: string
  /** 준비 목록을 만든 때의 여건. null이면 아직 만들지 않음 */
  generatedKey: string | null
  items: S3Item[]
  done: boolean
}

export const INITIAL_STATE: S3State = {
  v: 1,
  step: 1,
  conditions: { ...EMPTY_CONDITIONS },
  memo: '',
  generatedKey: null,
  items: [],
  done: false,
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

function validItem(value: unknown): value is S3Item {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  if (typeof item.id !== 'string' || typeof item.text !== 'string') return false
  if (item.kind !== 'prep' && item.kind !== 'parent') return false
  if (!COLUMN_ORDER.includes(item.column as never)) return false
  if (!Array.isArray(item.recordIds)) return false
  return true
}

export function loadS3State(): S3State {
  try {
    const raw = localStorage.getItem(S3_STATE_KEY)
    if (!raw) return INITIAL_STATE
    const data = JSON.parse(raw) as Partial<S3State> | null
    if (!data || data.v !== 1) return INITIAL_STATE
    const c = (data.conditions ?? {}) as Partial<Conditions>
    const items = Array.isArray(data.items) ? data.items.filter(validItem) : []
    const generatedKey = typeof data.generatedKey === 'string' && items.length > 0 ? data.generatedKey : null
    const step = generatedKey && (data.step === 2 || data.step === 3) ? data.step : 1
    return {
      v: 1,
      step,
      conditions: { time: str(c.time), people: str(c.people), place: str(c.place) },
      memo: typeof data.memo === 'string' ? data.memo : '',
      generatedKey,
      items: items.map((item) => ({
        ...item,
        edited: item.edited === true,
        added: item.added === true,
        deleted: item.deleted === true,
        moved: item.moved === true,
      })),
      done: generatedKey !== null && data.done === true,
    }
  } catch {
    return INITIAL_STATE
  }
}

export function saveS3State(state: S3State) {
  try {
    localStorage.setItem(S3_STATE_KEY, JSON.stringify(state))
  } catch {
    // 저장이 막혀도 화면은 계속 동작합니다.
  }
}
