// ============================================================
// mockS2.ts — 프로토타입 S2(추가 확인 및 소통, FF09)용 가상 데이터
//
// · mock.ts(S1)의 학생·기록·리포트 문장을 그대로 이어 씁니다.
// · 모든 인물·장면·문장은 연구용으로 새로 지은 가상의 내용입니다.
// · 따옴표(' ') 안의 글만 고치세요.
//
// [중요] 교사 참여자와 학부모 참여자는 따로 참여합니다.
//  - 교사 참여자에게는 학부모가 한 일(PARENT_INPUTS)을 미리 써 둔 내용으로 보여 줍니다.
//  - 학부모 참여자에게는 교사가 한 일(DEFAULT_SHARED_ITEMS, COUNSEL_RECORD)을 미리 써 둔 내용으로 보여 줍니다.
// ============================================================

import { DRAFT, RECORDS } from './mock';

// ---------- 1. 상담 정보 ----------

export const COUNSEL_INFO = {
  title: '11월 학부모 상담',
  materialSentDate: '2026-11-02', // 교사가 함께 볼 자료를 보낸 날 (월)
  counselDate: '2026-11-05', // 상담일 (목)
  counselDateLabel: '11월 5일(목) 오후',
  mode: '대면 상담', // 상담 자체는 서비스 밖에서 이루어짐
};

// ---------- 2. 함께 볼 자료 ----------
// 교사는 S1 리포트의 문장 가운데 상담에서 다루고 싶은 항목을 고릅니다.
// 후보: mock.ts의 DRAFT 문장 전체. 아래는 "교사가 고른 것"의 기본값입니다.

export interface SharedItem {
  id: string;
  sentenceId: string; // mock.ts DRAFT의 문장 id
  teacherAsk?: string; // 교사가 학부모에게 여쭤보고 싶은 점 (선택)
}

export const DEFAULT_SHARED_ITEMS: SharedItem[] = [
  {
    id: 'i1',
    sentenceId: 's12', // 10월 21일 "나도 같이 해도 돼?"라고 먼저 물음
    teacherAsk: '집에서는 친구나 형제에게 먼저 말을 거는 편인지 궁금합니다.',
  },
  {
    id: 'i2',
    sentenceId: 's08', // 모둠 활동에서 눈물이 고였을 때 숨 고르기를 함
    teacherAsk: '집에서 속상해할 때는 어떤 모습인지 궁금합니다.',
  },
  {
    id: 'i3',
    sentenceId: 's13', // 친구와 목소리가 커졌던 다음 날 먼저 사과함
  },
  {
    id: 'i4',
    sentenceId: 's24', // "내가 말할 때 끝까지 들어주면 좋겠다"고 일기에 씀
  },
];

/** 교사가 고르기 권장하는 개수 (화면 안내용) */
export const SHARED_ITEM_RANGE = { min: 3, max: 5 };

// ---------- 3. 학부모가 덧붙인 내용 (미리 써 둔 것) ----------

export type HomeView = 'similar' | 'different' | 'unsure';

export const HOME_VIEW_LABELS: Record<HomeView, string> = {
  similar: '집에서도 비슷해요',
  different: '집에서는 달라요',
  unsure: '잘 모르겠어요',
};

export interface ParentInput {
  id: string;
  itemId: string; // SharedItem.id
  homeView?: HomeView;
  homeNote?: string; // 가정에서 본 모습
  question?: string; // 궁금한 점
}

export const PARENT_INPUTS: ParentInput[] = [
  {
    id: 'p1',
    itemId: 'i1',
    homeView: 'different',
    homeNote:
      '집에서는 동생이나 사촌과 놀 때 먼저 하자고 잘 말하는 편이에요. 학교에서는 망설였다는 것을 리포트를 보고 처음 알았어요.',
    question: '먼저 물어본 뒤로 쉬는 시간에 친구들과 계속 같이 노는지 궁금합니다.',
  },
  {
    id: 'p2',
    itemId: 'i2',
    homeView: 'similar',
    homeNote: '집에서도 뜻대로 안 되면 말없이 방에 들어가요. 이유를 물으면 대답을 더 안 하는 날도 있어요.',
    question: '그럴 때 기다려 주는 게 좋은지, 먼저 말을 걸어 주는 게 좋은지 모르겠어요.',
  },
  {
    id: 'p3',
    itemId: 'i3',
    homeView: 'unsure',
    homeNote: '친구와 다툰 이야기는 집에서 하지 않아서 몰랐어요.',
    question: '어떤 일이 있었는지 조금 더 알 수 있을까요?',
  },
  {
    id: 'p4',
    itemId: 'i4',
    homeView: 'similar',
    homeNote: '저녁 시간에는 바빠서 이야기를 끝까지 듣기 어려운 날이 있어요. 아이가 일기에 쓴 말을 보고 마음에 남았어요.',
  },
];

/** 학부모 화면에서 눌러서 채울 수 있는 질문 예시 */
export const PARENT_QUESTION_CHIPS = [
  '이 모습이 자주 있었는지 궁금합니다.',
  '집에서는 어떻게 도와주면 좋을까요?',
  '그 뒤로는 어떻게 지내는지 궁금합니다.',
];

// ---------- 4. AI 요약 (미리 써 둔 것) ----------
// 학교 기록과 학부모가 덧붙인 내용을 나란히 놓고 요약한 결과입니다.

export type SummaryGroup = 'similar' | 'different' | 'parentAsks';

export const SUMMARY_GROUP_LABELS: Record<SummaryGroup, string> = {
  similar: '학교와 가정에서 비슷한 모습',
  different: '학교와 가정에서 다른 모습',
  parentAsks: '학부모가 궁금해하는 점',
};

export interface SummaryPoint {
  id: string;
  group: SummaryGroup;
  text: string;
  recordIds: string[]; // 근거가 된 학교 기록 (mock.ts RECORDS)
  parentInputIds: string[]; // 근거가 된 학부모 입력
}

export const AI_SUMMARY: SummaryPoint[] = [
  {
    id: 'm1',
    group: 'similar',
    text: '속상한 순간에 말이 줄어드는 모습은 학교와 가정에서 모두 나타납니다.',
    recordIds: ['r04'],
    parentInputIds: ['p2'],
  },
  {
    id: 'm2',
    group: 'similar',
    text: '자기 이야기를 끝까지 들어 주기를 바라는 마음은 학교 일기에 적혔고, 학부모도 같은 부분을 눈여겨보고 있습니다.',
    recordIds: ['r10'],
    parentInputIds: ['p4'],
  },
  {
    id: 'm3',
    group: 'different',
    text: '가정에서는 동생이나 사촌에게 먼저 놀자고 말하는 편이고, 학교에서는 10월 21일에 처음 먼저 묻는 모습이 관찰되었습니다.',
    recordIds: ['r02', 'r08'],
    parentInputIds: ['p1'],
  },
  {
    id: 'm4',
    group: 'parentAsks',
    text: '먼저 물어본 뒤로 쉬는 시간에 친구들과 계속 어울리는지 알고 싶어 합니다.',
    recordIds: ['r08', 'r10'],
    parentInputIds: ['p1'],
  },
  {
    id: 'm5',
    group: 'parentAsks',
    text: '속상해할 때 기다릴지, 먼저 말을 걸지 방법을 찾고 있습니다.',
    recordIds: ['r04', 'r09'],
    parentInputIds: ['p2'],
  },
  {
    id: 'm6',
    group: 'parentAsks',
    text: '친구와 목소리가 커졌던 일을 집에서는 듣지 못해, 어떤 일이었는지 알고 싶어 합니다.',
    recordIds: ['r09'],
    parentInputIds: ['p3'],
  },
];

// ---------- 5. AI 상담 질문 초안 (미리 써 둔 것) ----------
// 교사는 질문을 고르고, 고치고, 순서를 바꾸고, 직접 추가합니다.

export interface QuestionDraft {
  id: string;
  text: string;
  why: string; // 이 질문이 나온 이유 (화면에 작게 표시)
  recordIds: string[];
  parentInputIds: string[];
  selectedByDefault: boolean;
}

export const QUESTION_DRAFTS: QuestionDraft[] = [
  {
    id: 'q1',
    text: '집에서 먼저 "같이 하자"고 말할 때는 주로 누구와, 어떤 놀이를 할 때인가요?',
    why: '가정에서는 먼저 말하고 학교에서는 망설이는 차이를 함께 살펴보기 위한 질문',
    recordIds: ['r02', 'r08'],
    parentInputIds: ['p1'],
    selectedByDefault: true,
  },
  {
    id: 'q2',
    text: '속상해서 말이 줄었을 때, 다시 이야기를 꺼내기까지 집에서는 보통 얼마나 걸리나요?',
    why: '학교와 가정에서 비슷하게 나타나는 모습을 확인하기 위한 질문',
    recordIds: ['r04'],
    parentInputIds: ['p2'],
    selectedByDefault: true,
  },
  {
    id: 'q3',
    text: '학교에서는 숨 고르기를 쓰고 있습니다. 집에서 아이가 마음을 가라앉힐 때 쓰는 방법이 있나요?',
    why: '학교에서 쓰는 방법을 가정과 맞추기 위한 질문',
    recordIds: ['r04', 'r09'],
    parentInputIds: ['p2'],
    selectedByDefault: true,
  },
  {
    id: 'q4',
    text: '하루 중 아이의 이야기를 끝까지 들어 주기 좋은 때는 언제인가요?',
    why: '아이가 일기에 쓴 바람과 학부모가 덧붙인 내용을 잇기 위한 질문',
    recordIds: ['r10'],
    parentInputIds: ['p4'],
    selectedByDefault: true,
  },
  {
    id: 'q5',
    text: '친구와 있었던 일을 아이가 집에서 이야기하지 않을 때, 학교에서 어떤 방식으로 알려 드리면 좋을까요?',
    why: '학부모가 몰랐던 일을 궁금해한 점에서 나온 질문',
    recordIds: ['r09'],
    parentInputIds: ['p3'],
    selectedByDefault: false,
  },
];

// ---------- 6. 상담 기록 (미리 써 둔 것 — 학부모 참여자가 확인) ----------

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
        '집에서는 익숙한 동생·사촌에게 먼저 말하고, 학교에서는 여러 명이 이미 놀고 있을 때 망설인다는 점을 함께 확인했습니다. 10월 21일 이후 쉬는 시간에 블록 놀이에 두 번 더 함께했습니다.',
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

/** 교사 참여자가 상담 기록을 직접 쓸 때 화면에 보여 주는 가상의 상담 메모 */
export const COUNSEL_MEMO_FOR_TEACHER = [
  '집에서는 동생·사촌에게는 먼저 말함. 여러 명이 이미 놀고 있으면 망설이는 것 같다고 함.',
  '속상할 때 이유를 바로 물으면 말이 더 줄어듦 — 학교와 같음.',
  '이야기 듣기 좋은 때는 잠들기 전이라고 함.',
  '학교: 쉬는 시간 시작할 때 함께 놀 친구 한 명 정해 주기로 함(2주).',
  '가정: 속상할 때 10분 기다린 뒤 몸 느낌 묻기, 잠들기 전 5분 듣기.',
];

/** 학부모가 상담 기록을 본 뒤 고르는 응답 */
export const RECORD_CONFIRM_OPTIONS = [
  { id: 'ok', label: '확인했어요' },
  { id: 'differ', label: '다르게 이해한 부분이 있어요' },
];

// ---------- 7. 화면에서 쓰는 함수 ----------

/** 함께 볼 자료 항목의 문장과 근거 기록을 찾아 줍니다. */
export function resolveSharedItem(item: SharedItem) {
  const sentence = DRAFT.find((s) => s.id === item.sentenceId);
  const records = RECORDS.filter((r) => sentence?.evidenceIds.includes(r.id));
  return { item, sentence, records };
}

/** 항목에 달린 학부모 입력을 찾아 줍니다. */
export function parentInputFor(itemId: string): ParentInput | undefined {
  return PARENT_INPUTS.find((p) => p.itemId === itemId);
}

// ---------- 8. 상담 기록과 출처 기록의 연결 (2026-11-28 추가, 문장은 위와 같음) ----------
// 학부모가 상담 기록에서 "기록 보기"를 눌렀을 때 열리는 관찰 기록과,
// 그 주제에서 학부모 자신이 전한 내용(SharedItem.id)을 잇습니다.

export const COUNSEL_TOPIC_LINKS: Record<string, { recordIds: string[]; itemId: string }> = {
  t1: { recordIds: ['r02', 'r08'], itemId: 'i1' },
  t2: { recordIds: ['r04', 'r09'], itemId: 'i2' },
  t3: { recordIds: ['r10'], itemId: 'i4' },
};

/** COUNSEL_RECORD.schoolActions / homeActions의 같은 순서 항목에 연결된 관찰 기록 */
export const COUNSEL_ACTION_LINKS = {
  schoolActions: [['r02', 'r08'], ['r04', 'r09']],
  homeActions: [['r03', 'r04'], ['r10']],
};
