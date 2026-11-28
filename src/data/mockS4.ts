// ============================================================
// mockS4.ts — 프로토타입 S4(과업 #4 생활 속 실천과 돌아보기, FF17)용 가상 데이터 · v0.3 (11-A + 11-B)
//
// · 학생은 가상의 하람입니다. 상담 방향은 11월 상담에서 이어받습니다.
// · 모든 장면·문장은 연구용으로 새로 지은 가상의 내용입니다. 따옴표(' ') 안의 글만 고치세요.
//
// [원칙] AI는 부모의 말이 옳은지 판정하지 않고, 아이나 부모를 유형으로 나누지 않습니다.
//        실천 카드에는 생활 장면과 방향만 씁니다.
// ============================================================

import type { CharacterName } from '../ui/Character';

export const STUDENT_NAME = '하람';

// ---------- 1. 상담에서 정한 방향 ----------

export const DIRECTION = {
  label: '11월 상담에서 정한 방향',
  text: '속상할 때 기다린 뒤 몸 느낌 묻기',
};

// ---------- 2. 오늘의 실천 (장면 카드 3개 중 하나) ----------

export type SceneId = 'bed' | 'meal' | 'play';

export type PracticeScene = { id: SceneId; image: Extract<CharacterName, `scene-${string}`>; title: string; desc: string };

export const SCENES: PracticeScene[] = [
  { id: 'bed', image: 'scene-bed', title: '잠들기 전 이야기 시간', desc: '오늘 속상했던 일이 있었는지, 그때 몸이 어땠는지 물어요.' },
  { id: 'meal', image: 'scene-meal', title: '저녁 식사 시간', desc: '부모님이 먼저 오늘 마음을 들려줘요.' },
  { id: 'play', image: 'scene-play', title: '놀이 시간', desc: '놀이가 끝난 뒤 숨 고르기를 같이 해 봐요.' },
];

// ---------- 3. 반응 남기기 (얼굴 4개) ----------

export type ReactionId = 'said' | 'later' | 'silent' | 'skipped';

export const REACTIONS: { id: ReactionId; face: Extract<CharacterName, `emo-${string}`> | null; label: string }[] = [
  { id: 'said', face: 'emo-joy', label: '마음을 말했어요' },
  { id: 'later', face: 'emo-calm', label: '조금 뒤에 말했어요' },
  { id: 'silent', face: 'emo-bored', label: '말하지 않았어요' },
  { id: 'skipped', face: null, label: '오늘은 못 했어요' },
];

export const CHILD_WORDS_PLACEHOLDER = '예: "목이 꽉 막혔는데 지금은 괜찮아."';

// ---------- 4. 돌아보기 달력 (11월) ----------

/** 이 과업의 「오늘」. 오늘 남긴 반응이 이 날에 더해집니다. */
export const MONTH = { year: 2026, month: 11, label: '11월', today: 20 };

/** 오늘 전까지 남긴 반응(가상). 오늘 「조금 뒤에 말했어요」를 남기면 8번 · 그중 말한 날 4번이 됩니다. */
export const PAST_LOG: Record<number, Exclude<ReactionId, 'skipped'>> = {
  3: 'said',
  4: 'later',
  6: 'said',
  10: 'silent',
  11: 'said',
  13: 'later',
  17: 'said',
};

export const REACTION_DOT: Record<Exclude<ReactionId, 'skipped'>, string> = {
  said: '#5FC79F',
  later: '#A88DF5',
  silent: '#C9C4D4',
};

export const LEGEND: { id: Exclude<ReactionId, 'skipped'>; label: string }[] = [
  { id: 'said', label: '말했어요' },
  { id: 'later', label: '조금 뒤에' },
  { id: 'silent', label: '말하지 않았어요' },
];

export const REFLECT_QUESTION = `${STUDENT_NAME}이가 마음을 말로 꺼낸 건 어떤 때였나요?`;

// ---------- 5. 다음 정하기 (AI가 정리한 후보) ----------

export const NEXT_GROUPS = [
  {
    id: 'keep',
    label: '계속 살릴 점',
    options: [
      { id: 'k1', text: '재촉하지 않고 기다리기' },
      { id: 'k2', text: '잠들기 전 시간 쓰기' },
    ],
  },
  {
    id: 'change',
    label: '다르게 해 볼 점',
    options: [
      { id: 'c1', text: '"왜?" 대신 "어땠어?"로 묻기' },
      { id: 'c2', text: '내 마음 먼저 들려주기' },
    ],
  },
] as const;

export const NEXT_PICK_IDS: string[] = NEXT_GROUPS.flatMap((group) => group.options.map((option) => option.id));

/** 다음 주에 해 볼 실천(AI 추천). 오늘 고른 장면이 아닌 것부터 보여 주고 「바꾸기」로 돌립니다. */
export const NEXT_PRACTICES: { scene: SceneId; text: string }[] = [
  { scene: 'meal', text: '저녁 식사 시간 · 부모님이 먼저 오늘 마음 들려주기' },
  { scene: 'play', text: '놀이 시간 · 놀이가 끝난 뒤 숨 고르기 같이 하기' },
  { scene: 'bed', text: '잠들기 전 이야기 시간 · 몸 느낌 먼저 물어보기' },
];

export const TEACHER_QUESTION_PLACEHOLDER = '예: 말하지 않을 때 얼마나 더 기다리면 좋을까요?';
