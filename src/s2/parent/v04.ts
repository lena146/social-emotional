// 학부모 #2 상담 화면 (v0.4 피그마 2-3 · 2-6 · 2-7)의 고정 예시 데이터.
// 학부모 쪽 시연용으로만 씁니다. 교사 화면이 저장한 값은 읽지 않습니다(교사 쪽 내용도 여기 고정 문장으로 둠).
import type { AreaId } from '../../data/mock.ts'
import type { SheetId } from '../../ui/index.ts'

/** 2-3 상담 안내 카드 */
export const NOTICE = {
  arrived: '10월 23일 도착',
  title: '10월 학부모 상담',
  when: '10월 28일(수) 15:30 · 교실에서 만나요 · 20분',
  desc: '담임 선생님이 하람이의 10월 기록으로 상담을 준비하셨어요. 아래 자료를 보고 질문에 답해 주시면 상담 때 함께 봐요.',
  recordHint: '상담 전에 보면 좋아요',
  recordTitle: '하람이의 10월 사회정서학습 기록',
}

export interface AreaQuestion {
  id: string
  q: string
  /** 미리 적혀 있는 예시 답 (없으면 빈 칸) */
  example?: string
}

/** 2-3 선생님이 여쭤봐요: 영역 넷, 영역마다 질문 1~2개 */
export const QUESTIONS: { area: AreaId; items: AreaQuestion[] }[] = [
  {
    area: 'mind',
    items: [
      { id: 'm1', q: '집에서 기분을 말할 때 어떤 낱말을 쓰나요?', example: "'짜증 나'를 많이 써요. '서운해'는 잘 안 써요." },
      { id: 'm2', q: '하루 중 마음 이야기를 나누는 때가 있나요?' },
    ],
  },
  {
    area: 'self',
    items: [
      { id: 's1', q: '속상할 때 집에서는 어떻게 하나요?', example: '방에 들어가 혼자 있다가 나와요.' },
      { id: 's2', q: '마음을 가라앉힐 때 쓰는 방법이 있나요?' },
    ],
  },
  { area: 'relation', items: [{ id: 'r1', q: '형제나 동네 친구와 놀 때 먼저 다가가나요?' }] },
  { area: 'community', items: [{ id: 'c1', q: '집에서 맡아 하는 일이 있나요?' }] },
]

export const ASK_CHIPS = ['친구 관계', '학교에서 속상할 때', '수업 시간 모습', '집에서 도울 방법']
export const DEFAULT_CHIPS = ['친구 관계']
/** 학부모가 #1 「AI에게 묻기」에서 남긴 질문 (학부모 쪽 고정 예시) */
export const AI_ASK = '모둠에서 먼저 말을 못 꺼내는 건 걱정해야 하나요?'

export function initialAnswers(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const group of QUESTIONS) for (const item of group.items) out[item.id] = item.example ?? ''
  return out
}

/** 2-7 상담 기록 모음 */
export const NEXT_LOOK = {
  title: '다음 상담 때 함께 볼 것 · 11월 말',
  text: '하람이의 마음이 자라는 과정 · 마음을 말로 나타내고, 몸의 신호를 알아채고, 친구에게 먼저 다가가는 모습이 한 달 동안 어떻게 이어졌는지 함께 봐요.',
  chain: '9월 → 10월 상담이 한 일지로 이어져요.',
}

export const HISTORY = [
  { id: 'c10', day: 28, month: '10월', title: '10월 학부모 상담', line: '속상할 때는 기다린 뒤 몸 느낌 묻기', areas: ['self', 'relation'] as AreaId[], open: true },
  { id: 'r09', day: 30, month: '9월', title: '9월 리포트 받음', line: '마음을 말과 그림으로 나타내는 활동에 꾸준히 참여', areas: [] as AreaId[], open: false },
  { id: 'c09', day: 24, month: '9월', title: '9월 학부모 상담', line: '새 학년 적응, 친구 관계', areas: [] as AreaId[], open: false },
]

/** 2-6 상담일지 공유본 */
export const RECORD = {
  dateLabel: '10월 28일',
  title: '10월 학부모 상담',
  meta: '10월 28일(수) 15:30 · 대면 20분 · 담임 선생님과 어머니',
  topic: '상담 주제 · 학교와 집에서의 모습 맞춰 보기, 친구 관계',
  seenLabel: '선생님이 본 하람이 · 10월',
  seen: '마음을 낱말과 그림으로 꼼꼼히 표현하고, 친구를 기다려 줄 줄 알아요. 여럿이 있을 때는 지켜본 뒤 함께해요.',
  decidedTitle: '10월 상담에서 정한 것',
  decided: '속상할 때는 바로 묻기보다 기다린 뒤 몸 느낌을 물어요.',
  /** 정한 것 카드의 캐릭터 영역 */
  decidedArea: 'self' as AreaId,
  materials: ['body', 'kite'] as SheetId[],
  nextLook: '하람이의 마음이 자라는 과정을 함께 봐요. 마음 표현, 몸의 신호 알아채기, 친구에게 다가가기가 한 달 동안 어떻게 이어졌는지요. (11월 말)',
}

export interface AreaRecord {
  area: AreaId
  head: string
  school: string
  home: string
  /** 집에서 함께 해 볼 것 (keep이면 「지금처럼 이어 가요」) */
  todo: string
  keep?: boolean
}

export const AREA_RECORDS: AreaRecord[] = [
  {
    area: 'mind',
    head: '마음을 또렷한 낱말로 말해요',
    school: "'서운해요'처럼 마음을 낱말로 골라 말해요.",
    home: "'짜증 나'를 주로 쓰고, 잠들기 전에 이야기를 잘 해요.",
    todo: '저녁에 오늘 마음 낱말 하나 물어봐 주세요.',
  },
  {
    area: 'self',
    head: '몸의 신호로 마음을 알아채기 시작했어요',
    school: '속상할 때 목이 막히는 느낌을 알아채고 숨 고르기를 떠올려요.',
    home: '속상하면 방에 10분쯤 있다 나와요.',
    todo: '10분 기다린 뒤 "몸이 어때?"로 물어봐 주세요.',
  },
  {
    area: 'relation',
    head: '기다려 주고, 짝에게 먼저 다가가요',
    school: '친구를 기다려 주고, 월말엔 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
    home: '동생에게는 먼저 말하지만, 여럿이 있으면 망설여요.',
    todo: '동네 친구 한 명과 놀 기회를 만들어 주세요.',
  },
  {
    area: 'community',
    head: '맡은 일을 끝까지 해내요',
    school: '교실 화분 물 주기를 한 달 동안 이어 갔어요.',
    home: '식사 뒤 수저 놓기를 맡아 해요.',
    todo: '집에서도 맡은 일을 이어 가면 좋아요.',
    keep: true,
  },
]

/** 「자료별」 탭: 함께 본 자료마다 나눈 내용 */
export const BY_MATERIAL: Record<string, { name: string; school: string; talk: string }> = {
  body: {
    name: '몸 따라 마음 따라',
    school: '속상할 때 목이 꽉 막히는 느낌을 몸 그림에 표시했어요.',
    talk: '이유를 바로 물으면 말이 더 줄어드는 건 집도 같다는 이야기를 나눴어요.',
  },
  kite: {
    name: '날아라 스트레스! 날아라 연!',
    school: '스트레스를 날리는 방법으로 "숨 세 번 쉬고 물 마시기"를 적었어요.',
    talk: '학교에서 쓰는 숨 고르기를 집에서도 써 보기로 했어요.',
  },
}

export interface AddedNote {
  date: string
  who: string
  text: string
}

/** 상담 뒤 덧붙이기: 이미 남아 있는 기록 (고정 예시) */
export const NOTES: AddedNote[] = [
  { date: '10/29', who: '어머니', text: '10분 기다렸다가 "몸이 어때?"로 물었더니 목이 답답하다고 말했어요.' },
  { date: '10/31', who: '선생님', text: '짝 놀이 시간에 먼저 친구 이름을 불러 주기 시작했어요.' },
]
