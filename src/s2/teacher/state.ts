import type { AreaId } from '../../data/mock.ts'
import {
  AI_TOPICS,
  COUNSEL_SUMMARY_DRAFT,
  CUSTOM_ASK_CHIPS,
  DEFAULT_PICKED,
  PARENT_REPLY,
  materialOf,
  type CounselTopicDraft,
} from '../../data/mockS2.ts'
import type { SheetId } from '../../ui/index.ts'
import { isObject, isStringArray, isStringRecord } from '../storage.ts'

/** 교사가 직접 만든 주제 */
export type CustomTopic = { id: string; title: string; materials: SheetId[] }

/** 상담 준비·기록의 질문. topicId가 있으면 그 주제에서, parentAsk면 학부모가 묻고 싶은 점에서 나온 질문. */
export type Question = { id: string; text: string; topicId?: string; parentAsk?: boolean; custom?: boolean }

export type TeacherState = {
  step: 1 | 2 | 3
  /** 학부모에게 보냄 (2단계 열림) */
  sent: boolean
  /** 상담 시작 (3단계 열림) */
  started: boolean
  shared: boolean
  /** 담은 주제 id (담은 순서) */
  picked: string[]
  /** 주제 id → 함께 보여 줄 자료 */
  materials: Record<string, string[]>
  /** 주제 id → 학부모에게 물어볼 점 */
  asks: Record<string, string[]>
  custom: CustomTopic[]
  questions: Question[]
  summary: { headline: string; sub: string }
  /** 질문 id → 나눈 내용 / 정한 일(학교·가정) */
  talk: Record<string, string>
  school: Record<string, string>
  home: Record<string, string>
  nextCheck: string
}

export type Topic = CounselTopicDraft & { custom?: boolean }

/** 직접 만든 주제를 추천 주제와 같은 모양으로 맞춥니다. */
export function customToTopic(topic: CustomTopic): Topic {
  const areas = Array.from(new Set(topic.materials.map((sheet) => materialOf(sheet)?.area).filter(Boolean))) as AreaId[]
  const names = topic.materials.map((sheet) => materialOf(sheet)?.name ?? sheet)
  return {
    id: topic.id,
    rank: 0,
    title: topic.title,
    reason: '선생님이 직접 만든 주제예요',
    areas,
    materials: topic.materials,
    checked: topic.materials,
    askChips: CUSTOM_ASK_CHIPS,
    askDefault: [],
    question: `${topic.title}, 집에서는 어떤 모습인가요?`,
    short: topic.title,
    school: names.join(', '),
    schoolShort: names.join(', '),
    custom: true,
  }
}

export function allTopics(state: Pick<TeacherState, 'custom'>): Topic[] {
  return [...AI_TOPICS, ...state.custom.map(customToTopic)]
}

export function topicById(state: Pick<TeacherState, 'custom'>, id: string | undefined) {
  return allTopics(state).find((topic) => topic.id === id)
}

export function initialTeacherState(): TeacherState {
  return {
    step: 1,
    sent: false,
    started: false,
    shared: false,
    picked: [...DEFAULT_PICKED],
    materials: Object.fromEntries(AI_TOPICS.map((topic) => [topic.id, [...topic.checked]])),
    asks: Object.fromEntries(AI_TOPICS.map((topic) => [topic.id, [...topic.askDefault]])),
    custom: [],
    questions: [],
    summary: { ...COUNSEL_SUMMARY_DRAFT },
    talk: {},
    school: {},
    home: {},
    nextCheck: '',
  }
}

/** 보낼 때 담은 주제로 상담 질문 초안을 만듭니다(주제마다 하나 + 학부모가 묻고 싶은 점 하나). */
export function draftQuestions(state: TeacherState): Question[] {
  const fromTopics = state.picked.map((id) => ({ id: `q-${id}`, text: topicById(state, id)?.question ?? '', topicId: id }))
  return [...fromTopics, { id: 'q-parent', text: PARENT_REPLY.askQuestion, parentAsk: true }]
}

function isQuestion(data: unknown): data is Question {
  return isObject(data) && typeof data.id === 'string' && typeof data.text === 'string'
}

function isCustom(data: unknown): data is CustomTopic {
  return isObject(data) && typeof data.id === 'string' && typeof data.title === 'string' && isStringArray(data.materials)
}

function isListRecord(data: unknown): data is Record<string, string[]> {
  return isObject(data) && Object.values(data).every(isStringArray)
}

export function isTeacherState(data: unknown): data is TeacherState {
  if (!isObject(data)) return false
  return (
    (data.step === 1 || data.step === 2 || data.step === 3) &&
    typeof data.sent === 'boolean' &&
    typeof data.started === 'boolean' &&
    typeof data.shared === 'boolean' &&
    isStringArray(data.picked) &&
    isListRecord(data.materials) &&
    isListRecord(data.asks) &&
    Array.isArray(data.custom) &&
    data.custom.every(isCustom) &&
    Array.isArray(data.questions) &&
    data.questions.every(isQuestion) &&
    isObject(data.summary) &&
    typeof data.summary.headline === 'string' &&
    typeof data.summary.sub === 'string' &&
    isStringRecord(data.talk) &&
    isStringRecord(data.school) &&
    isStringRecord(data.home) &&
    typeof data.nextCheck === 'string'
  )
}
