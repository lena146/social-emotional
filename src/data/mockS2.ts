// ============================================================
// mockS2.ts — 과업 #2 상담(FF09·FF10)용 가상 데이터 (v0.3 시안 기준)
//
// · 시안 원본: spec/design/mockup_v03/build.py 의 T2a·P2a·T2b·T2c·P2b·P2b2.
// · 기록은 수업 활동지와 교사 관찰 메모만 씁니다(아이의 AI 마음일기·AI 기록은 넣지 않음).
// · 모든 인물·장면·문장은 연구용으로 새로 지은 가상의 내용입니다.
// · 따옴표(' ') 안의 글만 고치세요.
//
// [중요] 교사 참여자와 학부모 참여자는 따로 참여합니다.
//  - 교사 참여자에게는 학부모의 답(PARENT_REPLY)을 미리 써 둔 내용으로 보여 줍니다.
//  - 학부모 참여자에게는 교사가 보낸 자료(SENT_TO_PARENT)와 상담 기록(COUNSEL_RESULT)을 미리 써 둔 내용으로 보여 줍니다.
// ============================================================

import type { AreaId } from './mock';
import type { SheetId } from '../ui/ActivitySheet';

// ---------- 1. 상담 정보 ----------

export const COUNSEL_INFO = {
  title: '11월 학부모 상담',
  materialSentDate: '2026-11-02', // 교사가 함께 볼 자료를 보낸 날 (월)
  counselDate: '2026-11-05', // 상담일 (목)
  counselDateLabel: '11월 5일(목) 오후',
  mode: '대면 상담', // 상담 자체는 서비스 밖에서 이루어짐
};


// ---------- 2. 한 달 기록 (함께 보여 줄 자료 후보) ----------
// 수업 활동지와 교사 관찰 메모. sheet는 활동지 그림 id(src/ui/ActivitySheet).

export interface Material {
  sheet: SheetId;
  name: string; // 활동 이름
  area: AreaId;
  memo?: boolean; // 교사 관찰 메모
  text: string; // 학부모에게 보이는 한 문장
}

export const MATERIALS: Material[] = [
  { sheet: 'body', name: '몸 따라 마음 따라', area: 'self', text: '「몸 따라 마음 따라」에서 속상할 때 목이 꽉 막힌다고 표시했어요.' },
  { sheet: 'kite', name: '날아라 연', area: 'self', text: '「날아라 연」에서 숨 고르기를 스트레스 날리는 방법으로 적었어요.' },
  { sheet: 'mood', name: '마음 용어 만나기', area: 'mind', text: "「마음 용어 만나기」에서 '서운해요'를 골라 짝이 먼저 간 일을 말했어요." },
  { sheet: 'meal', name: '마음 밥상', area: 'mind', text: "「마음 밥상」에 화가 가라앉는 '따뜻한 국'을 그렸어요." },
  { sheet: 'memo', name: '놀이 짝꿍 시간', area: 'relation', memo: true, text: '「놀이 짝꿍」 시간에 짝에게 먼저 "같이 해도 돼?"라고 물었어요.' },
  { sheet: 'clover', name: '장점 네잎클로버', area: 'relation', text: "「장점 네잎클로버」에서 친구들이 '기다려 줘'를 하람이의 장점으로 꼽았어요." },
  { sheet: 'garden', name: '함께 가꿔요', area: 'community', text: '「함께 가꿔요」에서 교실 화분 물 주기를 맡아 한 달 동안 했어요.' },
];

export function materialOf(sheet: string): Material | undefined {
  return MATERIALS.find((m) => m.sheet === sheet);
}

// ---------- 3. AI가 추천한 상담 주제 (교사 T2a) ----------
// 영역 구분 없이 한 달 기록을 모아 고른 통합 주제. 주제마다 함께 보여 줄 자료 후보가 있습니다.

export interface CounselTopicDraft {
  id: string;
  rank: number; // AI 추천 순위
  title: string;
  reason: string; // 추천 이유
  areas: AreaId[];
  materials: SheetId[]; // 자료 후보
  checked: SheetId[]; // 처음에 골라 둔 자료
  askChips: string[]; // 학부모에게 물어볼 점 후보
  askDefault: string[];
  question: string; // 상담 준비(T2b)의 질문 초안
  short: string; // 상담 기록(T2c)의 카드 제목
  school: string; // 학교에서 · 활동 기록 (T2b)
  schoolShort: string; // 학교에서 (T2c)
}

export const AI_TOPICS: CounselTopicDraft[] = [
  {
    id: 'tp1',
    rank: 1,
    title: '속상할 때 마음을 말로 꺼내기',
    reason: '몸 그림, 날아라 연, 마음 용어 활동에서 같은 모습이 이어져요',
    areas: ['self', 'mind'],
    materials: ['body', 'kite', 'mood'],
    checked: ['body', 'kite'],
    askChips: ['집에서 속상할 때 모습', '진정하는 방법', '이야기하기 좋은 때'],
    askDefault: ['집에서 속상할 때 모습'],
    question: '속상할 때 진정하는 방법을 집과 학교에서 맞춰 볼까요?',
    short: '속상할 때 진정하는 방법',
    school: '목이 꽉 막힌다고 표시, 숨 고르기를 방법으로 적음',
    schoolShort: '숨 고르기를 방법으로 적음',
  },
  {
    id: 'tp2',
    rank: 2,
    title: '여럿이 있을 때 먼저 다가가기',
    reason: '짝과는 먼저 묻지만, 모둠에서는 기다리는 모습이 있어요',
    areas: ['relation', 'community'],
    materials: ['memo', 'clover'],
    checked: ['memo'],
    askChips: ['집에서 친구와 놀 때 모습', '먼저 말을 거는 상대', '쉬는 시간 이야기'],
    askDefault: ['집에서 친구와 놀 때 모습'],
    question: '여럿이 있을 때 먼저 다가가는 모습을 집에서는 어떻게 보시나요?',
    short: '여럿이 있을 때 먼저 다가가기',
    school: '짝에게는 먼저 "같이 해도 돼?"라고 물음, 모둠에서는 기다림',
    schoolShort: '짝에게 먼저 물음, 모둠에서는 기다림',
  },
];

/** 처음에 담아 둔 주제 (시안: 추천 1만 담긴 상태) */
export const DEFAULT_PICKED = ['tp1'];

/** 교사가 직접 만든 주제의 물어볼 점 후보 */
export const CUSTOM_ASK_CHIPS = ['집에서 본 모습', '집에서 도와주는 방법'];

// ---------- 4. 학부모의 답 (미리 써 둔 것 — 교사 참여자가 T2b에서 봄) ----------

export const PARENT_REPLY = {
  /** 주제 id → 「선생님이 궁금한 점」에 학부모가 쓴 답 */
  answers: {
    tp1: { full: '집에서는 속상하면 방에 들어가 혼자 있다가 나와요.', short: '방에 혼자 있다가 나와요' },
  } as Record<string, { full: string; short: string }>,
  /** 학부모가 선생님께 묻고 싶은 점 */
  ask: { full: '친구 관계도 이야기하고 싶어요', short: '친구 관계' },
  /** 학부모가 묻고 싶은 점에서 나온 질문 초안 */
  askQuestion: '친구 관계는 언제 더 편하게 이야기하나요?',
  askShort: '친구 관계',
  /** 이 질문과 이어지는 학교 기록 */
  askSheet: 'memo' as SheetId,
  askSchool: '짝에게는 먼저 묻지만, 여럿일 때는 기다리는 모습',
};

// ---------- 5. 상담 기록 초안 (교사 T2c) ----------

export const COUNSEL_SUMMARY_DRAFT = {
  headline: '속상할 때는 바로 묻기보다 기다린 뒤 몸 느낌을 묻기로 했어요.',
  sub: '친구 관계는 짝과는 편하지만 여럿일 때 망설인다는 점을 함께 확인했어요.',
};

/** 입력 칸의 예시(placeholder). 시안에 채워져 있던 문장입니다. */
export const RECORD_EXAMPLES = {
  talk: '이유를 바로 물으면 말이 더 줄어드는 건 집도 같다고 함.',
  school: '숨 고르기 뒤 한 문장 말하기',
  home: '10분 기다린 뒤 몸 느낌 묻기',
  nextCheck: '한 달 뒤, 숨 고르기를 집에서도 써 봤는지',
};

/** 교사 참여자가 상담 기록을 쓸 때 오른쪽에 보이는 상담 메모 (진행자가 학부모 역할) */
export const COUNSEL_MEMO_FOR_TEACHER = [
  '동생에게는 먼저 말하지만 여럿이면 망설임.',
  '속상할 때 이유를 바로 물으면 말이 줄어듦.',
  '이야기 듣기 좋은 때는 잠들기 전.',
];

// ---------- 6. 학부모 화면 (미리 써 둔 교사 쪽 내용) ----------

/** 교사가 보낸 자료 (P2a) */
export const SENT_TO_PARENT = {
  topicId: 'tp1',
  title: '속상할 때 마음을 말로 꺼내기',
  area: 'self' as AreaId,
  materials: ['body', 'kite'] as SheetId[],
  teacherAsk: '집에서 속상할 때 모습',
};

/** 상담 기록 목록 (P2b) */
export const COUNSEL_HISTORY = [
  { id: 'c11', day: 5, month: '11월', title: '11월 학부모 상담', line: '속상할 때는 기다린 뒤 몸 느낌 묻기', areas: ['self', 'relation'] as AreaId[], open: true },
  { id: 'r10', day: 31, month: '10월', title: '10월 리포트 받음', line: '마음을 말과 그림으로 나타내는 활동에 꾸준히 참여', areas: [] as AreaId[], open: false },
  { id: 'c09', day: 24, month: '9월', title: '9월 학부모 상담', line: '새 학년 적응, 친구 관계', areas: [] as AreaId[], open: false },
];

/** 11월 상담 기록 (P2b2) */
export const COUNSEL_RESULT = {
  dateLabel: '11월 5일',
  decided: '속상할 때는 바로 묻기보다 기다린 뒤 몸 느낌을 물어요.',
  school: '숨 고르기 뒤 한 문장 말하기',
  home: '10분 기다린 뒤 몸 느낌 묻기',
  /** 자료별로 나눈 내용 */
  byMaterial: {
    body: '이유를 바로 물으면 말이 더 줄어드는 건 집도 같다는 이야기를 나눴어요.',
    kite: '학교에서 쓰는 숨 고르기를 집에서도 써 보기로 했어요.',
  } as Record<string, string>,
  /** 학부모 답이 비어 있을 때 「집에서」 칸에 보이는 글 */
  homeFallback: '방에 혼자 있다가 나와요',
  friends: '친구 관계는 짝과는 편하지만 여럿일 때 망설인다는 점을 함께 확인했어요.',
  nextCheck: '한 달 뒤, 숨 고르기를 집에서도 써 봤는지',
};

// ---------- 7. 상담 기록 (과업 #3이 이어 씀, v0.2 문장 그대로) ----------

export interface CounselTopic {
  id: string;
  question: string; // 상담에서 나눈 질문
  discussed: string; // 나눈 내용
}

export const COUNSEL_RECORD = {
  date: COUNSEL_INFO.counselDate,
  dateLabel: COUNSEL_INFO.counselDateLabel,
  mode: COUNSEL_INFO.mode,
  topics: [
    {
      id: 't1',
      question: '먼저 "같이 하자"고 말하는 모습',
      discussed:
        '집에서는 익숙한 동생·사촌에게 먼저 말하고, 학교에서는 여러 명이 이미 놀고 있을 때 망설인다는 점을 함께 확인했습니다. 10월 21일 이후 놀이 짝꿍 시간에 두 번 더 먼저 함께하자고 했습니다.',
    },
    {
      id: 't2',
      question: '속상해서 말이 줄어들 때',
      discussed:
        '학교와 가정 모두에서 이유를 바로 물으면 말이 더 줄어든다는 점이 같았습니다. 학교에서는 숨 고르기를 한 뒤에 이야기를 꺼냈습니다.',
    },
    {
      id: 't3',
      question: '아이의 이야기를 끝까지 듣는 시간',
      discussed: '저녁 준비 시간보다 잠들기 전이 이야기 나누기 좋다는 이야기를 나누었습니다.',
    },
  ] as CounselTopic[],
  schoolActions: [
    '2주 동안 쉬는 시간이 시작될 때 함께 놀 친구 한 명을 미리 정해 줍니다.',
    '속상해 보일 때는 바로 이유를 묻지 않고, 숨 고르기를 한 뒤 이야기합니다.',
  ],
  homeActions: [
    '속상해 보일 때 이유를 바로 묻지 않고 10분쯤 기다린 뒤 "지금 몸 어디가 답답해?" 하고 묻습니다.',
    '잠들기 전 5분 동안 아이의 이야기를 끝까지 듣습니다.',
  ],
  nextCheck: '11월 리포트를 공유할 때 두 가지를 다시 함께 살펴봅니다.',
};

