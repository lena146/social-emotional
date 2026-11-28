// S2 화면 저장 (localStorage). v0.3에서 상태 모양이 바뀌어 키 끝에 -v3을 붙였습니다. 읽기 실패·형식 오류는 기본값으로 돌아갑니다.

export const S2_TEACHER_KEY = 's2-teacher-v3'
export const S2_PARENT_KEY = 's2-parent-v3'

export function loadS2<T>(key: string, fallback: T, valid: (data: unknown) => data is T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const data: unknown = JSON.parse(raw)
    return valid(data) ? data : fallback
  } catch {
    return fallback
  }
}

export function saveS2(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장할 수 없는 환경(사생활 보호 모드 등)에서는 화면 상태만 유지합니다.
  }
}

export function isObject(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null && !Array.isArray(data)
}

export function isStringArray(data: unknown): data is string[] {
  return Array.isArray(data) && data.every((item) => typeof item === 'string')
}

export function isStringRecord(data: unknown): data is Record<string, string> {
  return isObject(data) && Object.values(data).every((item) => typeof item === 'string')
}
