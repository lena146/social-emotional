// 과업 #2 상담 · 교사 화면 v0.4 (피그마 11/29 안 2-1 · 2-2 · 2-4 · 2-5) 표시용 고정 데이터.
// 학부모 쪽 값(미리 보낸 것 · 덧붙인 기록)도 교사 앱 안의 고정 예시입니다. 학부모 앱과 주고받지 않습니다.
import type { AreaId } from '../../data/mock.ts'

export const AREAS: AreaId[] = ['mind', 'self', 'relation', 'community']

/* ---------- 2-1 학생 고르기 ---------- */

export type StudentStatus = 'planned' | 'done' | 'unscheduled'

export type ClassStudent = {
  id: string
  name: string
  when: string
  /** 일시순 정렬용 (월일시분). 일정이 없으면 큰 수. */
  order: number
  status: StudentStatus
  parentAsk?: boolean
  /** 10월 기록이 남은 날 · 영역별 막대 너비 (마음·자기·관계·공동체) */
  bars: [number, number, number, number]
}

export const STATUS_LABEL: Record<StudentStatus, string> = {
  planned: '상담 예정',
  done: '상담 완료',
  unscheduled: '일정 잡기 전',
}

export const CLASS_STUDENTS: ClassStudent[] = [
  { id: 'haram', name: '하람', when: '10월 28일(수) 15:30 · 대면', order: 10281530, status: 'planned', parentAsk: true, bars: [36, 18, 22, 96] },
  { id: 's2', name: '서준', when: '10월 28일(수) 16:00 · 전화', order: 10281600, status: 'planned', bars: [28, 22, 14, 82] },
  { id: 's3', name: '지우', when: '10월 29일(목) 15:00 · 대면', order: 10291500, status: 'planned', parentAsk: true, bars: [22, 28, 32, 92] },
  { id: 's4', name: '도윤', when: '10월 29일(목) 15:40 · 화상', order: 10291540, status: 'planned', bars: [32, 14, 18, 88] },
  { id: 's5', name: '하은', when: '10월 26일(월) 상담함', order: 10260000, status: 'done', bars: [42, 26, 28, 96] },
  { id: 's6', name: '민준', when: '10월 30일(금) 15:00 · 대면', order: 10301500, status: 'planned', bars: [22, 18, 26, 78] },
  { id: 's7', name: '서아', when: '일정 잡기 전', order: 99999999, status: 'unscheduled', bars: [28, 32, 22, 92] },
  { id: 's8', name: '예준', when: '10월 30일(금) 16:00 · 전화', order: 10301600, status: 'planned', parentAsk: true, bars: [22, 8, 36, 74] },
  { id: 's9', name: '지안', when: '10월 27일(화) 상담함', order: 10270000, status: 'done', bars: [32, 22, 28, 96] },
]

/** 반 전체 수 (보이는 9명 + 나머지 15명) */
export const CLASS_TOTAL = { all: 24, planned: 8, parentAsk: 3, done: 2, unscheduled: 14, hidden: 15 }

export type GatherTag = 'shared' | 'pick' | 'teacher' | 'continue' | 'parent'

/** 하람을 누르면 모이는 자료 */
export const GATHER: { title: string; sub: string; tag: GatherTag }[] = [
  { title: '10월 사회정서학습 기록', sub: '10월 리포트로 정리 중', tag: 'shared' },
  { title: '활동 기록 10건', sub: '마음 건강 3 · 자기 인식·조절 2 · 관계 3 · 공동체 2', tag: 'pick' },
  { title: '교사 관찰 메모 3건', sub: '10/8 · 10/14 · 10/27', tag: 'teacher' },
  { title: '지난 상담 · 9월', sub: '정한 일 1개 · 새 학년 적응, 친구 관계', tag: 'continue' },
  { title: '학부모가 남긴 질문 1', sub: 'AI에게 묻기에서 「선생님께 남기기」', tag: 'parent' },
  { title: '학부모 요청 주제', sub: '친구 관계', tag: 'parent' },
]

export const GATHER_TAG_LABEL: Record<GatherTag, string> = {
  shared: '학부모와 공유',
  pick: '고를 수 있음',
  teacher: '교사만',
  continue: '이어 보기',
  parent: '학부모 요청',
}

/* ---------- 2-2 상담 준비 ---------- */

export type CounselInfo = { when: string; how: string; by: string; who: string; topic: string }

export const COUNSEL_INFO_V4: CounselInfo = {
  when: '10월 28일(수) 15:30',
  how: '대면 · 교실 · 20분',
  by: '담임교사',
  who: '어머니 · 담임교사',
  topic: '친구 관계',
}

export const GATHERED_CHIPS: { label: string; parent?: boolean }[] = [
  { label: '10월 기록' },
  { label: '활동 기록 10' },
  { label: '9월 상담 정한 일' },
  { label: '학부모 질문 1', parent: true },
  { label: '학부모 요청 · 친구 관계', parent: true },
]

export const TOPIC_HEADLINE = '학교에서 보인 하람이의 모습을 나누고, 집에서의 모습을 여쭤 함께 맞춰 보기'

/** 학부모에게 확인할 것 (영역마다 학교에서 본 모습 + 질문 둘) */
export const CHECK_AREAS: Record<AreaId, { school: string; parentAsk?: boolean }> = {
  mind: { school: "'서운해요'처럼 마음을 낱말로 골라 말해요." },
  self: { school: '속상할 때 몸 느낌을 알아채고 숨 고르기를 떠올려요.' },
  relation: { school: '친구를 기다려 주고, 짝에게 먼저 다가가기 시작했어요.', parentAsk: true },
  community: { school: '맡은 화분 물 주기를 한 달 동안 이어 갔어요.' },
}

export type CheckQuestion = { id: string; area: AreaId; text: string; on: boolean }

export const CHECK_QUESTIONS: CheckQuestion[] = [
  { id: 'c1', area: 'mind', text: '집에서 기분을 말할 때 어떤 낱말을 쓰나요?', on: true },
  { id: 'c2', area: 'mind', text: '하루 중 마음 이야기를 나누는 때가 있나요?', on: true },
  { id: 'c3', area: 'self', text: '속상할 때 집에서는 어떻게 하나요?', on: true },
  { id: 'c4', area: 'self', text: '마음을 가라앉힐 때 쓰는 방법이 있나요?', on: true },
  { id: 'c5', area: 'relation', text: '형제나 동네 친구와 놀 때 먼저 다가가나요?', on: true },
  { id: 'c6', area: 'relation', text: '친구 이야기를 집에서 자주 하나요?', on: false },
  { id: 'c7', area: 'community', text: '집에서 맡아 하는 일이 있나요?', on: true },
  { id: 'c8', area: 'community', text: '가족과 정한 약속은 어떻게 지키나요?', on: false },
]

export const LAST_COUNSEL = {
  done: '9월에 정한 일 · 짝 놀이 시간에 친구 이름 불러 보기 (학교) · 저녁에 친구 이야기 하나 묻기 (가정)',
  check: '이번에 확인할 것 → 짝과는 먼저 묻게 됐어요(10/27 기록). 집에서도 친구 이야기가 늘었는지 여쭤봐요.',
}

/** 학부모가 미리 보낸 것 (교사 앱 안의 고정 예시) */
export const PARENT_SENT = {
  topic: '친구 관계',
  question: '모둠에서 먼저 말을 못 꺼내는 건 걱정해야 하나요?',
}

/** 사회정서학습 종합 · 학교에서 보인 모습 */
export const SCHOOL_SUMMARY: Record<AreaId, { text: string; activity: string }> = {
  mind: { text: '마음 낱말을 고르면 이유까지 말해요.', activity: '마음 용어 만나기' },
  self: { text: '속상할 때 몸 느낌을 알아차리고 숨 고르기를 떠올려요.', activity: '몸 따라 마음 따라' },
  relation: { text: '짝에게는 먼저 묻지만 모둠에서는 기다려요.', activity: '놀이 짝꿍 시간' },
  community: { text: '맡은 일을 한 달 동안 꾸준히 해요.', activity: '함께 가꿔요' },
}

/* ---------- 2-4 상담 중 기록 ---------- */

export const RECORD_SCHOOL: Record<AreaId, string> = {
  mind: "'서운해요'처럼 마음을 낱말로 골라 말해요.",
  self: '속상할 때 목이 막히는 느낌을 알아채고 숨 고르기를 떠올려요.',
  relation: '친구를 기다려 주고, 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
  community: '맡은 화분 물 주기를 한 달 동안 이어 갔어요.',
}

/** 상담하며 적은 메모 예시 (시연 시작 상태: 상담 12분째) */
export const RECORD_HOME: Record<AreaId, string[]> = {
  mind: ["'짜증 나'를 많이 씀. '서운해'는 잘 안 씀.", '이야기 듣기 좋은 때는 잠들기 전.'],
  self: ['방에 혼자 10분쯤 있다 나와서 안김.', '이유를 바로 물으면 말이 더 줄어듦.'],
  relation: ['동생에게는 먼저 말하지만 여럿이면 망설임.'],
  community: ['식사 뒤 수저 놓기를 맡아 함.'],
}

export const RECORD_AGREED: Record<AreaId, string[]> = {
  mind: ['가정 · 저녁에 오늘 마음 낱말 하나 묻기'],
  self: ['가정 · 10분 기다린 뒤 "몸이 어때?"로 묻기', '학교 · 숨 고르기 뒤 한 문장 말하기'],
  relation: ['학교 · 놀이 짝꿍 시간에 한 명과 먼저 시작'],
  community: [],
}

export const RECORD_PARENT_Q = `「${PARENT_SENT.question}」 → 지켜본 뒤 함께하는 모습, 짝에게 먼저 다가간 10/27 기록을 함께 봄.`
export const RECORD_OTHER = '숨 고르기를 집에서도 함께 해 보기로 함. 11월 말에 다시 이야기하기로 함.'
export const RECORD_TEACHER_MEMO = '집안 사정으로 요즘 바쁘다고 하심. 학부모 공유본에는 넣지 않음.'

/* ---------- 2-5 상담일지 (AI 초안) ---------- */

export const JOURNAL_SUMMARY =
  '하람이는 마음을 낱말과 그림으로 꼼꼼히 표현하고, 친구를 기다려 줄 줄 알아요. 속상할 때 몸의 신호를 알아채기 시작했고, 짝에게는 먼저 다가가지만 여럿이 있을 때는 지켜본 뒤 함께해요. 집에서도 비슷한 모습이 보여, 학교와 집에서 같은 말로 마음을 묻기로 했어요.'

export type JournalRow = { title: string; school: string; home: string; actions: string[] }

export const JOURNAL_ROWS: Record<AreaId, JournalRow> = {
  mind: {
    title: '마음을 또렷한 낱말로 말해요',
    school: "'서운해요'를 골라 짝이 먼저 간 일을 말했어요. 화가 가라앉는 '따뜻한 국'을 그렸어요.",
    home: "집에서는 '짜증 나'를 주로 써요. 잠들기 전에 이야기를 잘 해요.",
    actions: ['가정 · 저녁에 오늘 마음 낱말 하나 묻기', '학교 · 마음 용어 카드로 오늘 마음 고르기'],
  },
  self: {
    title: '몸의 신호로 마음을 알아채기 시작했어요',
    school: '속상할 때 목이 꽉 막힌다고 몸 그림에 표시했고, 숨 고르기를 방법으로 적었어요.',
    home: '속상하면 방에 10분쯤 있다 나와요. 이유를 바로 물으면 말이 줄어요.',
    actions: ['가정 · 10분 기다린 뒤 "몸이 어때?"로 묻기', '학교 · 숨 고르기 뒤 한 문장 말하기'],
  },
  relation: {
    title: '기다려 주고, 짝에게 먼저 다가가요',
    school: '친구들이 \'기다려 줘\'를 장점으로 꼽았고, 월말엔 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
    home: '동생에게는 먼저 말하지만, 여럿이 있으면 망설여요.',
    actions: ['학교 · 놀이 짝꿍 시간에 한 명과 먼저 시작', '가정 · 동네 친구 한 명과 놀 기회 만들기'],
  },
  community: {
    title: '맡은 일을 끝까지 해내요',
    school: '교실 화분 물 주기를 한 달 동안 이어 갔어요.',
    home: '식사 뒤 수저 놓기를 맡아 해요.',
    actions: [],
  },
}

export const NO_ACTION = '이번 상담에서는 정한 일 없음 · 지금처럼 이어 가기'

/** AI가 기록지에 없던 내용으로 보탠 정한 일 (기록지에 적은 것 뒤에 붙음) */
export const AI_EXTRA_ACTIONS: Partial<Record<AreaId, string[]>> = {
  mind: ['학교 · 마음 용어 카드로 오늘 마음 고르기'],
  relation: ['가정 · 동네 친구 한 명과 놀 기회 만들기'],
}

export const JOURNAL_EXTRA_TEACHER_MEMO = '모둠 활동 중 갈등 장면은 다른 학생 정보가 섞여 있어 이곳에만 남김. 11월 모둠 구성 때 참고.'

export const JOURNAL_NEXT = '하람이의 마음이 자라는 과정 · 마음 표현, 몸의 신호 알아채기, 친구에게 다가가기가 한 달 동안 어떻게 이어졌는지'

export type AfterNote = { id: string; date: string; via: string; text: string; area: AreaId; by: 'parent' | 'teacher' }

/** 상담 뒤 덧붙인 기록 (학부모가 남긴 것도 교사 앱 안의 고정 예시) */
export const AFTER_NOTES: AfterNote[] = [
  { id: 'a1', date: '10/29', via: '알림장 · 어머니', text: '집에서 속상할 때 10분 기다렸다가 "몸이 어때?"로 물었더니, 목이 답답하다고 말했어요.', area: 'self', by: 'parent' },
  { id: 'a2', date: '10/31', via: '짧은 만남 · 담임', text: '짝 놀이 시간에 먼저 친구 이름을 불러 주기 시작했어요. 어머니께 알려 드림.', area: 'relation', by: 'teacher' },
]

export const AFTER_VIA = ['알림장 · 담임', '전화 · 담임', '짧은 만남 · 담임'] as const

export const SHARE_PARTS = ['상담 정보', '상담 요약', '영역별 나눈 내용', '정한 일', '다음 상담 때 볼 것', '상담 뒤 덧붙인 기록']
