import type { AreaId } from '../data/mock.ts'
import type { SheetId } from '../ui/ActivitySheet.tsx'

/**
 * 교사 #3(학급 목표와 개별 목표 · 계획 세우기) v0.4 표시용 고정 데이터.
 * 피그마 v0.4 「11/29 안」 3-1 · 3-2 · 3-3 문구 그대로입니다.
 * - 교사 화면에서만 씁니다. 학부모 화면과 주고받는 값은 없습니다.
 * - AI 제안·「다시 제안받기」 답은 미리 써 둔 각본입니다. 실제 AI를 부르지 않습니다.
 */

export const CLASS_INFO = {
  context: '10월 사회정서학습 계획 · 2학년 4반',
  classLabel: '2학년 4반',
  size: 24,
  period: '10월 5일 ~ 10월 30일',
  periodLong: '기간 · 10월 5일 ~ 10월 30일 (4주)',
  weeks: ['1주 · 10/5', '2주 · 10/12', '3주 · 10/19', '4주 · 10/26'],
}

// ---------- 3-1 우리 반 10월 기록 ----------

/** 영역별로 기록이 남은 날 · 반 평균. 막대는 모두 같은 눈금(하루 = 같은 길이)으로 그립니다. */
export const CLASS_RECORD: { area: AreaId; days: number }[] = [
  { area: 'mind', days: 7 },
  { area: 'self', days: 4 },
  { area: 'relation', days: 6 },
  { area: 'community', days: 9 },
]
/** 막대 눈금의 끝(일). 피그마: 245px 막대에 하루 11px → 약 22일. */
export const RECORD_SCALE_DAYS = 22
export const RECORD_LOWEST: AreaId = 'self'
export const RECORD_NOTE =
  '자기 인식·조절 기록이 가장 적어요. 24명 중 15명이 4일 이하이고, 10월 상담 세 가정에서도 「속상할 때」 이야기가 나왔어요.'

/** 피그마 막대 색(진한 영역 색). */
export const BAR_COLOR: Record<AreaId, string> = {
  mind: 'bg-[#f4a58a]',
  self: 'bg-[#a99ceb]',
  relation: 'bg-[#6fcba3]',
  community: 'bg-[#e8b93a]',
}

// ---------- 3-1 학급 공동 목표 ----------

export type GoalId = 'g-self' | 'g-rel' | 'g-com' | 'custom'

export type GoalOption = {
  id: Exclude<GoalId, 'custom'>
  title: string
  area: AreaId
  note: string
  /** AI가 먼저 제안한 목표(✦ 보라 글씨) */
  suggested?: boolean
  /** 3-3 「정한 까닭」 */
  reason: string
}

export const GOALS: GoalOption[] = [
  {
    id: 'g-self',
    title: '속상한 마음을 알아채고 말로 꺼내기',
    area: 'self',
    note: '✦ 제안 · 기록이 가장 적은 영역이고, 상담에서도 같은 이야기가 나왔어요',
    suggested: true,
    reason:
      '우리 반 10월 기록에서 자기 인식·조절 기록이 가장 적었고(반 평균 4일, 24명 중 15명이 4일 이하), 10월 상담 세 가정에서도 「속상할 때」 이야기가 나왔어요.',
  },
  {
    id: 'g-rel',
    title: '모둠에서 서로 기다려 주기',
    area: 'relation',
    note: '10월 모둠 활동에서 차례를 기다리는 기록이 늘고 있어요',
    reason: '10월 모둠 활동에서 차례를 기다리는 기록이 늘고 있어요(긍정적 관계 반 평균 6일). 이 흐름을 4주 동안 이어 가요.',
  },
  {
    id: 'g-com',
    title: '교실 일을 함께 맡기',
    area: 'community',
    note: '당번 활동 기록은 꾸준해요 · 다음 달 목표로도 좋아요',
    reason: '당번 활동 기록이 꾸준해요(건강한 공동체 반 평균 9일). 맡은 일을 함께 해내는 경험을 반 전체로 넓혀요.',
  },
]

export const CUSTOM_GOAL_REASON = '선생님이 직접 정한 목표예요. 우리 반 10월 기록과 상담 내용을 함께 보고 정했어요.'

// ---------- 3-2 반 전체 활동 ----------

export type ClassActivity = {
  id: string
  title: string
  /** 제목 옆 칩 (예: 아침 5분 · 매일) */
  chip: string
  /** 3-3 표 「언제」 칸 */
  when: string
  why: string
  material?: { name: string; sheet: SheetId; grade: string }
  /** 1~4주에 하는지 */
  weeks: [boolean, boolean, boolean, boolean]
  /** 처음부터 체크돼 있는지 */
  picked?: boolean
}

const EVERY: [boolean, boolean, boolean, boolean] = [true, true, true, true]
const EVEN: [boolean, boolean, boolean, boolean] = [false, true, false, true]

const SELF_ACTIVITIES: ClassActivity[] = [
  {
    id: 'a-weather',
    title: '아침 「마음 날씨」 고르기',
    chip: '아침 5분 · 매일',
    when: '아침 5분 · 매일',
    why: '마음 낱말 고르기는 10월에도 꾸준했던 활동이라 부담이 적어요.',
    material: { name: '마음 용어 카드', sheet: 'mood', grade: '2학년' },
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'a-body',
    title: '「몸 따라 마음 따라」 이어 하기',
    chip: '창체 · 2주차 · 4주차',
    when: '창체',
    why: '10월에 몸 신호를 처음 알아챈 학생이 많아요. 한 번 더 하면 익숙해져요.',
    material: { name: '몸 그림 활동지', sheet: 'body', grade: '2학년' },
    weeks: EVEN,
    picked: true,
  },
  {
    id: 'a-sentence',
    title: '종례 「마음 한 문장」 돌아가며 말하기',
    chip: '종례 5분 · 주 3회',
    when: '종례 5분 · 주 3회',
    why: '알아챈 마음을 말로 꺼내는 연습으로 이어져요.',
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'a-breath',
    title: '수업 전 숨 고르기 3번',
    chip: '수업 전 1분',
    when: '수업 전 1분',
    why: '몸 신호를 알아챈 뒤 가라앉히는 방법을 함께 익혀요.',
    weeks: EVERY,
  },
  {
    id: 'a-board',
    title: '교실 「마음 날씨」 게시판',
    chip: '교실 게시판',
    when: '교실 게시판',
    why: '말하기 어려운 학생도 붙임 쪽지로 마음을 나타낼 수 있어요.',
    weeks: EVERY,
  },
]

const REL_ACTIVITIES: ClassActivity[] = [
  {
    id: 'r-turn',
    title: '모둠 「차례 카드」 돌리기',
    chip: '모둠 활동 · 매번',
    when: '모둠 활동 · 매번',
    why: '10월에 차례를 기다리는 기록이 늘었어요. 카드로 차례를 눈에 보이게 해요.',
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'r-belt',
    title: '「친구 Belt」 이어 하기',
    chip: '창체 · 2주차 · 4주차',
    when: '창체',
    why: '짝에게 "같이 하자"고 말한 기록이 있어요. 모둠으로 넓혀 봐요.',
    material: { name: '친구 Belt 활동지', sheet: 'belt', grade: '2학년' },
    weeks: EVEN,
    picked: true,
  },
  {
    id: 'r-thanks',
    title: '종례 「고마운 친구」 한 명 말하기',
    chip: '종례 5분 · 주 3회',
    when: '종례 5분 · 주 3회',
    why: '기다려 준 친구를 알아봐 주면 기다리는 일이 즐거워져요.',
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'r-clover',
    title: '「장점 네잎클로버」 모둠판',
    chip: '교실 게시판',
    when: '교실 게시판',
    why: '모둠 친구의 좋은 점을 붙여 두면 서로 기다려 줄 까닭이 생겨요.',
    material: { name: '장점 네잎클로버 활동지', sheet: 'clover', grade: '2학년' },
    weeks: EVERY,
  },
]

const COM_ACTIVITIES: ClassActivity[] = [
  {
    id: 'c-check',
    title: '아침 당번 체크표 함께 보기',
    chip: '아침 5분 · 매일',
    when: '아침 5분 · 매일',
    why: '당번 기록이 꾸준해요. 체크표를 함께 보면 빠진 일을 서로 챙겨요.',
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'c-garden',
    title: '「함께 가꿔요」 이어 하기',
    chip: '창체 · 2주차 · 4주차',
    when: '창체',
    why: '우리 반을 위해 할 일을 정해 본 활동이라 이어 하기 쉬워요.',
    material: { name: '함께 가꿔요 활동지', sheet: 'garden', grade: '2학년' },
    weeks: EVEN,
    picked: true,
  },
  {
    id: 'c-review',
    title: '종례 「오늘 맡은 일」 돌아보기',
    chip: '종례 5분 · 주 3회',
    when: '종례 5분 · 주 3회',
    why: '해낸 일을 말로 나누면 다음 날 맡은 일을 기억하기 쉬워요.',
    weeks: EVERY,
    picked: true,
  },
  {
    id: 'c-role',
    title: '모둠 역할 돌아가며 맡기',
    chip: '모둠 활동 · 매주',
    when: '모둠 활동 · 매주',
    why: '모든 학생이 한 번씩 이끄는 역할을 맡아 봐요.',
    weeks: EVERY,
  },
]

/** 목표별 AI 제안 활동. 직접 쓴 목표는 기록이 가장 적은 영역(자기 인식·조절) 활동을 제안합니다. */
export const ACTIVITIES_BY_GOAL: Record<GoalId, ClassActivity[]> = {
  'g-self': SELF_ACTIVITIES,
  'g-rel': REL_ACTIVITIES,
  'g-com': COM_ACTIVITIES,
  custom: SELF_ACTIVITIES,
}

/** 「+ 학급 자료실에서 더 찾기」로 찾는 활동(목표 상관없이 학급 자료실에 있는 것). */
export const LIBRARY_ACTIVITIES: ClassActivity[] = [
  {
    id: 'l-kite',
    title: '「날아라 연」 숨 고르기',
    chip: '창체 · 3주차',
    when: '창체',
    why: '학급 자료실 · 숨을 길게 내쉬며 마음을 가라앉히는 활동이에요.',
    material: { name: '날아라 연 활동지', sheet: 'kite', grade: '2학년' },
    weeks: [false, false, true, false],
  },
  {
    id: 'l-meal',
    title: '「마음 밥상」 차리기',
    chip: '창체 · 1주차',
    when: '창체',
    why: '학급 자료실 · 마음을 돌보는 방법을 그림으로 나타내요.',
    material: { name: '마음 밥상 활동지', sheet: 'meal', grade: '2학년' },
    weeks: [true, false, false, false],
  },
]

/**
 * 「✦ 다시 제안받기」 각본.
 * - 요청에 아침·종례·시간·바쁘 가 있으면 아침 활동을 종례로 옮긴 제안으로 바꿉니다(그 자리에서 교체).
 * - 아니면 목표별 다음 제안을 하나 더 보여 줍니다. 다 쓰면 「더 제안할 활동이 없어요」.
 */
export const RESUGGEST_TIME_WORDS = ['아침', '종례', '시간', '바빠', '바쁘', '오후']

export const MORNING_TO_CLOSING: Record<string, ClassActivity> = {
  'a-weather': {
    id: 'a-weather-closing',
    title: '종례 「마음 날씨」 고르기',
    chip: '종례 3분 · 매일',
    when: '종례 3분 · 매일',
    why: '아침 대신 종례에 하도록 옮겼어요. 마음 낱말 고르기는 그대로라 부담이 적어요.',
    material: { name: '마음 용어 카드', sheet: 'mood', grade: '2학년' },
    weeks: EVERY,
  },
  'c-check': {
    id: 'c-check-closing',
    title: '종례 당번 체크표 함께 보기',
    chip: '종례 3분 · 매일',
    when: '종례 3분 · 매일',
    why: '아침 대신 종례에 하도록 옮겼어요. 하루 맡은 일을 끝에 함께 확인해요.',
    weeks: EVERY,
  },
}

export const RESUGGEST_MORE: Record<GoalId, ClassActivity[]> = {
  'g-self': [
    {
      id: 'x-pair',
      title: '짝과 「마음 날씨」 나누기',
      chip: '아침 3분 · 주 2회',
      when: '아침 3분 · 주 2회',
      why: '혼자 고르는 것보다 짝에게 말해 보면 말로 꺼내는 연습이 돼요.',
      weeks: EVERY,
    },
    {
      id: 'x-story',
      title: '그림책 읽고 「속상한 장면」 이야기하기',
      chip: '국어 · 3주차',
      when: '국어',
      why: '다른 사람의 속상한 마음을 먼저 말해 보면 내 마음도 꺼내기 쉬워요.',
      weeks: [false, false, true, false],
    },
  ],
  'g-rel': [
    {
      id: 'x-wait',
      title: '「기다려 줘서 고마워」 한마디',
      chip: '모둠 활동 · 매번',
      when: '모둠 활동 · 매번',
      why: '기다려 준 친구에게 바로 말해 주면 기다리는 일이 칭찬으로 이어져요.',
      weeks: EVERY,
    },
  ],
  'g-com': [
    {
      id: 'x-help',
      title: '「도움 당번」 하루씩 맡기',
      chip: '매일',
      when: '매일',
      why: '맡은 일을 자주 잊는 친구를 함께 챙기는 역할이에요.',
      weeks: EVERY,
    },
  ],
  custom: [],
}
RESUGGEST_MORE.custom = RESUGGEST_MORE['g-self']

/** 3-3 표 아래 한 줄의 앞부분 */
export const DAILY_NOTE = '하루 10분 안팎'

// ---------- 3-1 · 3-2 학생 ----------

export type Adjust = { id: string; text: string; when: string; picked?: boolean }

export type Student = {
  id: string
  name: string
  /** 10월에 보인 모습 */
  seen: string
  /** 10월 상담에서 정한 일 (없으면 null → 「—」) */
  consult: string | null
  /** AI가 먼저 개별 목표로 표시한 학생 */
  flagged?: boolean
  /** 개별 목표 제안 (없으면 선생님이 직접 씁니다) */
  goal?: { text: string; area: AreaId }
  adjusts?: Adjust[]
  /** 가정과 이어 가기 (상담 날짜 · 할 일) */
  home?: { date: string; text: string }
  /** 다시 볼 때 */
  review?: string
}

export const STUDENTS: Student[] = [
  {
    id: 'haram',
    name: '하람',
    seen: '짝에게는 먼저 다가가지만, 여럿이 있을 때는 지켜본 뒤 함께해요.',
    consult: '10/28 · 놀이 짝꿍처럼 한 명과 먼저 시작',
    flagged: true,
    goal: { text: '여럿이 있을 때 한 명에게 먼저 말 건네기', area: 'relation' },
    adjusts: [
      { id: 'h1', text: '「마음 한 문장」 뒤 모둠 친구 한 명에게 말 건네기', when: '종례 · 주 3회', picked: true },
      { id: 'h2', text: '놀이 짝꿍을 3명 모둠으로 넓히기', when: '창체' },
    ],
    home: { date: '10/28 상담', text: '동네 친구 한 명과 놀 기회 만들기' },
    review: '2주 뒤 · 먼저 말 건넨 날 세기',
  },
  {
    id: 'seojun',
    name: '서준',
    seen: '마음 낱말을 여러 가지로 골라 말해요.',
    consult: null,
    goal: { text: '마음 낱말을 친구에게 알려 주기', area: 'mind' },
    adjusts: [
      { id: 's1', text: '「마음 날씨」 고를 때 짝에게 낱말 하나 알려 주기', when: '아침 · 매일', picked: true },
      { id: 's2', text: '「마음 한 문장」 때 새 낱말 써 보기', when: '종례 · 주 3회' },
    ],
    review: '4주 뒤 · 새로 쓴 낱말 세기',
  },
  {
    id: 'jiwoo',
    name: '지우',
    seen: '속상하면 말보다 울음이 먼저 나와요.',
    consult: '10/29 · 속상할 때 "나는 ~해서 속상해" 말해 보기',
    flagged: true,
    goal: { text: '속상할 때 한 문장으로 말하기', area: 'self' },
    adjusts: [
      { id: 'j1', text: '「마음 한 문장」 카드를 책상에 두기', when: '매일', picked: true },
      { id: 'j2', text: '속상할 때 잠깐 쉬는 자리 정해 두기', when: '수업 중' },
    ],
    home: { date: '10/29 상담', text: '집에서도 "나는 ~해서 속상해" 틀 쓰기' },
    review: '2주 뒤 · 한 문장으로 말한 날 세기',
  },
  {
    id: 'doyun',
    name: '도윤',
    seen: '모둠 활동에서 친구 차례를 기다려 줘요.',
    consult: '10/29 · 지금처럼 이어 가기',
    goal: { text: '기다려 준 뒤 내 생각도 말하기', area: 'relation' },
    adjusts: [
      { id: 'd1', text: '모둠 활동 끝에 내 생각 한 가지 말하기', when: '모둠 활동', picked: true },
      { id: 'd2', text: '「마음 한 문장」 때 먼저 말해 보기', when: '종례 · 주 1회' },
    ],
    home: { date: '10/29 상담', text: '지금처럼 이어 가기' },
    review: '2주 뒤 · 먼저 말한 날 세기',
  },
  {
    id: 'haeun',
    name: '하은',
    seen: '마음 그림을 꼼꼼히 그리고 설명해요.',
    consult: '10/26 · 지금처럼 이어 가기',
    goal: { text: '그린 마음을 친구 앞에서 말하기', area: 'mind' },
    adjusts: [
      { id: 'e1', text: '교실 「마음 날씨」 게시판에 그림 붙이기', when: '교실 게시판', picked: true },
      { id: 'e2', text: '「마음 한 문장」 때 그림 보며 말하기', when: '종례 · 주 3회' },
    ],
    home: { date: '10/26 상담', text: '지금처럼 이어 가기' },
    review: '4주 뒤 · 친구 앞에서 말한 날 세기',
  },
  {
    id: 'yejun',
    name: '예준',
    seen: '맡은 당번 일을 자주 잊어요.',
    consult: '10/30 · 당번 체크표를 집에서도 함께 보기',
    flagged: true,
    goal: { text: '맡은 일 끝까지 해내기', area: 'community' },
    adjusts: [
      { id: 'y1', text: '당번 체크표에 스스로 표시하기', when: '매일', picked: true },
      { id: 'y2', text: '짝과 함께 당번 맡기', when: '2주차부터' },
    ],
    home: { date: '10/30 상담', text: '당번 체크표 집에서도 함께 보기' },
    review: '4주 뒤 · 체크표 빈칸 세기',
  },
]

/** 「+ 18명 더 보기」로 펼치는 학생. 개별 목표 제안이 없어서 체크하면 선생님이 그 자리에서 씁니다. */
const MORE_NAMES = ['민준', '서연', '지호', '수아', '은우', '지안', '시우', '하린', '유준', '다은', '준서', '채원', '건우', '소윤', '우진', '예린', '현우', '나은']
const MORE_SEEN = [
  '마음 날씨를 매일 빠짐없이 골라요.',
  '모둠 활동에서 친구 말을 끝까지 들어요.',
  '당번 일을 스스로 챙겨요.',
  '몸 신호를 그림으로 잘 나타내요.',
  '짝과 함께하는 놀이를 즐겨요.',
  '자기 생각을 또박또박 말해요.',
]
export const MORE_STUDENTS: Student[] = MORE_NAMES.map((name, i) => ({
  id: `m${i + 1}`,
  name,
  seen: MORE_SEEN[i % MORE_SEEN.length],
  consult: null,
}))

export const ALL_STUDENTS: Student[] = [...STUDENTS, ...MORE_STUDENTS]
export const STUDENT_BY_ID = new Map(ALL_STUDENTS.map((s) => [s.id, s]))

/** 개별 목표 제안이 없는 학생의 조정(학급 활동 안에서) 기본값. */
export const GENERIC_ADJUSTS: Adjust[] = [
  { id: 'g1', text: '고른 학급 활동 때 선생님이 한 번 더 묻기', when: '학급 활동 중', picked: true },
  { id: 'g2', text: '짝과 함께 활동하기', when: '창체' },
]

// ---------- 3-3 확인과 다시 보기 ----------

export function reviewLines(goalAreaName: string | null, individualCount: number) {
  return [
    `· 2주 뒤(10/16) 학급 기록 지도에서 ${goalAreaName ?? '학급 목표'} 기록이 남은 날을 봐요.`,
    '· 4주 뒤(10/30) 10월 리포트 초안에 계획과 기록을 함께 담아요.',
    individualCount > 0
      ? `· 개별 ${individualCount}명은 다음 상담에서 「다음 상담 때 볼 것」으로 이어 봐요.`
      : '· 다음 상담에서 학급 목표를 「다음 상담 때 볼 것」으로 이어 봐요.',
  ]
}

export const CONFIRM_NOTE =
  '확정하면 학급 계획은 주간 수업 계획에, 개별 계획은 학생 기록과 다음 상담 준비에 이어져요. 문장을 누르면 바로 고칠 수 있어요.'
export const DONE_NOTE = '계획을 확정했어요. 학급 계획은 주간 수업 계획에, 개별 계획은 학생 기록과 다음 상담 준비에 이어져요.'

// ---------- 공통 색 (피그마 값) ----------
export const PURPLE = 'text-[#4b3fb0]'
export const GREEN = 'text-[#14543a]'
export const FAINT = 'text-[#a6a1b3]'
