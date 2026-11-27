// ============================================================
// mockS4.ts — 프로토타입 S4(과업 #4 생활 속 실천과 돌아보기, FF17)용 가상 데이터
//
// · 학생은 mock.ts의 하람(가상)입니다. 상담 내용은 mockS2.ts의 상담 기록을 이어받습니다.
// · 모든 인물·장면·문장은 연구용으로 새로 지은 가상의 내용입니다.
// · 따옴표(' ') 안의 글만 고치세요.
//
// [원칙] AI는 부모의 말이 옳은지 판정하지 않고, 완성된 대사·순서를 주지 않으며,
//        아이나 부모를 유형으로 나누지 않습니다. 실천 카드에는 생활 장면과 방향만 씁니다.
// ============================================================

import { STUDENT } from './mock';
import { COUNSEL_INFO } from './mockS2';

// ---------- 1. 상담에서 정한 지원 방향 ----------

export const SUPPORT_DIRECTION = {
  from: `${COUNSEL_INFO.title}에서 정한 방향`,
  text: '양보한 뒤의 마음을 말로 표현하도록 돕기',
};

// ---------- 2. 실천 카드 3개 (4-1에서 AI가 제안한 것, 4-2에서 하나 고름) ----------
// 생활 장면(scene)과 방향(direction)만 씁니다. 대사와 순서는 쓰지 않습니다.

export interface PracticeCard {
  id: string;
  kind: string; // 카드 종류 (자녀에 맞춘 것 / 부모에 맞춘 것 / 특별한 제안)
  scene: string; // 생활 장면
  direction: string; // 해 볼 방향
}

export const PRACTICE_CARDS: PracticeCard[] = [
  {
    id: 'child',
    kind: `${STUDENT.name}에게 맞춘 실천`,
    scene: '잠들기 전 이야기 시간',
    direction: `오늘 누군가에게 양보한 일이 있었는지 함께 떠올리고, 그때의 마음을 ${STUDENT.name}이가 자기 말로 꺼낼 수 있게 기다려 줍니다.`,
  },
  {
    id: 'parent',
    kind: '부모님께 맞춘 실천',
    scene: '저녁 식사 시간',
    direction: '부모님이 양보했던 일과 그때의 마음을 들려주어, 마음을 말로 꺼내는 모습을 보여 줍니다.',
  },
  {
    id: 'special',
    kind: '특별한 제안',
    scene: '보드게임이나 블록 놀이',
    direction: '놀이 중에 차례나 물건을 양보하는 순간이 생기면, 놀이가 끝난 뒤 그때의 마음을 함께 이야기해 봅니다.',
  },
];

// ---------- 3. 살펴볼 질문 (첫마디 쓰기, 원할 때만 펼침) ----------

export const LOOK_QUESTIONS = [
  { id: 'l1', text: `${STUDENT.name}이가 이 말을 들으면 어떤 마음일까요?` },
  { id: 'l2', text: `이 말 뒤에 ${STUDENT.name}이가 대답할 자리가 남아 있나요?` },
  { id: 'l3', text: '이 말에서 내가 직접 본 것과 내 짐작은 어느 부분인가요?' },
];

// ---------- 4. 실천 후 아이의 반응 예시 (4-3, 진행자 대역) ----------

export const CHILD_REACTION = {
  guide: '실천했다고 가정하고 아래 반응을 참고해 주세요.',
  moments: [
    '처음에는 "몰라." 하고 고개를 돌렸습니다.',
    '잠깐 조용히 있다가 "동생한테 블록 줬는데, 좀 아까웠어."라고 말했습니다.',
    '"그래도 동생이 웃어서 괜찮았어." 하고 고개를 끄덕였습니다.',
  ],
};

/** 본 것 / 내 생각 칸의 자리 표시 글 (엑셀 N①) */
export const REACTION_FIELDS = {
  seen: { label: '본 것·들은 것', placeholder: '예: 고개를 끄덕였다' },
  thought: { label: '내 생각·느낌', placeholder: '예: 내 말에 동의한 것 같다' },
};

// ---------- 5. 돌아볼 질문 (4-3 이어서) ----------

export const REFLECT_QUESTIONS = [
  { id: 'r1', text: `${STUDENT.name}이가 마음을 말로 꺼낸 건 어떤 때였나요?` },
  { id: 'r2', text: '처음 생각한 첫마디와 실제로 한 말은 어떻게 달랐나요?' },
  { id: 'r3', text: '다음에도 같은 장면에서 해 보고 싶나요, 다른 장면이 나을까요?' },
];

// ---------- 6. 다음 정하기 (4-4) ----------

export const NEXT_FIELDS = [
  { id: 'keep', label: '계속 살릴 점' },
  { id: 'change', label: '다르게 해 볼 점' },
  { id: 'next', label: '다음에 해 볼 말·행동' },
] as const;

export type NextFieldId = (typeof NEXT_FIELDS)[number]['id'];

/** 선생님께 물을 질문 초안 (AI가 쓴 것). 고른 실천 장면을 넣어 만듭니다. */
export function teacherQuestionDraft(card: PracticeCard | undefined) {
  const scene = card ? card.scene : '집';
  return `${scene}에 양보한 일을 이야기 나눴더니, ${STUDENT.name}이가 처음에는 "몰라."라고 하다가 조금 뒤에 마음을 말했습니다. 처음에 말하지 않을 때 더 기다리는 게 좋을지, 학교에서는 어떻게 하시는지 여쭙고 싶습니다.`;
}
