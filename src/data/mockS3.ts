// ============================================================
// mockS3.ts — 프로토타입 S3(과업 #3, FF20 학생별 지원 실행 준비)용 가상 데이터
//
// · mock.ts(S1)의 기록과 mockS2.ts의 상담 기록을 이어 씁니다(읽기만).
// · AI 준비 목록과 학부모 문장은 미리 써 둔 것입니다. AI는 판정·점수를 만들지 않고,
//   정하지 않은 조건은 "교사가 정할 사항"으로 남깁니다(값이 null).
// · 따옴표(' ') 안의 글만 고치세요.
// ============================================================

import { COUNSEL_RECORD } from './mockS2';

// ---------- 1. 상담에서 정한 지원 방향 ----------

export const SUPPORT_DIRECTION = {
  text: '속상한 마음을 말로 표현하도록 돕기',
  fromLabel: `${COUNSEL_RECORD.dateLabel} 상담 기록`,
  /** 상담 기록 가운데 이 방향과 이어지는 주제 (COUNSEL_RECORD.topics의 id) */
  topicId: 't2',
  /** 관련 관찰 기록 (mock.ts RECORDS) */
  recordIds: ['r03', 'r04', 'r05', 'r09'],
};

/** 상담 기록에서 이 방향과 이어지는 부분을 꺼내 줍니다. */
export function directionFromCounsel() {
  const topic = COUNSEL_RECORD.topics.find((item) => item.id === SUPPORT_DIRECTION.topicId);
  return {
    topic,
    schoolAction: COUNSEL_RECORD.schoolActions[1],
    homeAction: COUNSEL_RECORD.homeActions[0],
  };
}

// ---------- 2. 지도 여건 선택지 ----------

export type ConditionKey = 'time' | 'people' | 'place';

export const CONDITION_OPTIONS: Record<ConditionKey, { label: string; options: string[] }> = {
  time: { label: '시간', options: ['아침 활동 10분', '쉬는 시간', '점심시간 뒤', '방과 후'] },
  people: { label: '인원', options: ['개별', '소그룹'] },
  place: { label: '장소', options: ['교실', '상담실'] },
};

export type Conditions = Record<ConditionKey, string | null>;

export const EMPTY_CONDITIONS: Conditions = { time: null, people: null, place: null };

// ---------- 3. AI 준비 목록과 학부모 문장 (미리 써 둔 것) ----------

export type Column = 'now' | 'more' | 'consult';

export const COLUMN_LABELS: Record<Column, { title: string; hint: string }> = {
  now: { title: '지금 시작할 지원', hint: '지금 여건으로 바로 할 수 있는 지도' },
  more: { title: '더 준비할 조건', hint: '시간·방법·자료를 더 정해야 하는 것' },
  consult: { title: '학부모와 상의할 사항', hint: '학부모에게 전하고 함께 정할 것' },
};

export const COLUMN_ORDER: Column[] = ['now', 'more', 'consult'];

/** 교사용 준비 항목. when·how·material이 null이면 "교사가 정할 사항"으로 보입니다. */
export interface PrepItem {
  id: string;
  kind: 'prep';
  text: string; // 지도할 내용
  when: string | null; // 시간
  how: string | null; // 방법
  material: string | null; // 사용할 자료
  recordIds: string[];
  column: Column; // AI가 처음 놓은 칸
}

/** 학부모에게 전할 설명·질문 */
export interface ParentLine {
  id: string;
  kind: 'parent';
  label: '설명' | '질문';
  text: string;
  recordIds: string[];
  column: Column;
}

export type SupportItem = PrepItem | ParentLine;

/** AI가 여건과 무관하게 처음 정한 칸 (빈 칸이 채워지면 이 칸으로 돌아갑니다) */
export const AI_COLUMN: Record<string, Column> = {};

function both(a: string | null, b: string | null) {
  return a && b ? `${a} · ${b}` : null;
}

/** 지도 여건을 받아 AI 준비 목록 초안을 만듭니다(미리 써 둔 문장에 여건만 채움). */
export function composePrepItems(c: Conditions): PrepItem[] {
  const draft: (Omit<PrepItem, 'kind' | 'column'> & { aiColumn: Column })[] = [
    {
      id: 'a1',
      text: '숨 고르기를 한 뒤 "몸 어디가 답답했어?"처럼 몸 느낌부터 말해 보게 돕기',
      when: '속상한 일이 있을 때 바로',
      how: '개별 · 교사가 곁에서',
      material: '몸 신호 그리기 활동지(10월 8일)',
      recordIds: ['r03', 'r04', 'r09'],
      aiColumn: 'now',
    },
    {
      id: 'a2',
      text: '속상한 이유를 바로 묻지 않고, 숨 고르기 뒤에 이야기 꺼내기',
      when: '수업·쉬는 시간 중 필요할 때',
      how: '교사가 기다렸다가 말 걸기',
      material: '없음',
      recordIds: ['r04', 'r09'],
      aiColumn: 'now',
    },
    {
      id: 'a3',
      text: '감정 낱말 카드에서 지금 마음에 맞는 낱말 고르기 연습',
      when: c.time,
      how: both(c.people, c.place),
      material: '감정 낱말 카드(학급 보유)',
      recordIds: ['r01', 'r03'],
      aiColumn: 'now',
    },
    {
      id: 'a4',
      text: '속상했던 일 다음 날, 그때 마음을 짧게 말로 돌아보기',
      when: c.time,
      how: c.place ? `개별 · ${c.place}` : null,
      material: '없음',
      recordIds: ['r09'],
      aiColumn: 'now',
    },
    {
      id: 'a5',
      text: '말이 나오지 않을 때 손 신호나 카드로 알리는 방법을 함께 정하기',
      when: c.time,
      how: '개별 · 교사와 둘이',
      material: null,
      recordIds: ['r03', 'r05'],
      aiColumn: 'more',
    },
    {
      id: 'a6',
      text: '모둠에서 의견을 정하기 전에 "내 의견이 안 뽑힐 수도 있어"를 미리 이야기 나누기',
      when: '모둠 활동 시작 전',
      how: null,
      material: '없음',
      recordIds: ['r04'],
      aiColumn: 'more',
    },
  ];
  return draft.map(({ aiColumn, ...rest }) => {
    AI_COLUMN[rest.id] = aiColumn;
    const open = rest.when === null || rest.how === null || rest.material === null;
    return { ...rest, kind: 'prep', column: open ? 'more' : aiColumn };
  });
}

export const PARENT_LINES: ParentLine[] = [
  {
    id: 'b1',
    kind: 'parent',
    label: '설명',
    text: '학교에서는 속상할 때 숨 고르기를 한 뒤, 몸 느낌부터 말로 해 보도록 돕기 시작합니다.',
    recordIds: ['r03', 'r04'],
    column: 'consult',
  },
  {
    id: 'b2',
    kind: 'parent',
    label: '질문',
    text: '집에서 속상할 때 하람이가 쓰는 말이나 몸짓이 있나요? 학교에서도 같은 말을 써 보려고 합니다.',
    recordIds: ['r03'],
    column: 'consult',
  },
  {
    id: 'b3',
    kind: 'parent',
    label: '질문',
    text: '10분쯤 기다린 뒤 몸 느낌을 물어보셨을 때 하람이가 어떻게 답했는지 알려 주실 수 있을까요?',
    recordIds: ['r04'],
    column: 'consult',
  },
];

/** 처음 AI가 만든 전체 목록 */
export function composeSupportItems(c: Conditions): SupportItem[] {
  return [...composePrepItems(c), ...PARENT_LINES];
}

export function conditionsKey(c: Conditions) {
  return `${c.time ?? ''}|${c.people ?? ''}|${c.place ?? ''}`;
}

// 새로고침 뒤에도 AI_COLUMN을 쓸 수 있게 한 번 채워 둡니다.
composePrepItems(EMPTY_CONDITIONS);
