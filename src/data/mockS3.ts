// ============================================================
// mockS3.ts — 프로토타입 S3(과업 #3 개별 지원 준비, FF20)용 가상 데이터 · v0.3 (10-B)
//
// · AI 추천과 대화는 미리 써 둔 각본입니다. 실제 AI를 부르지 않습니다.
// · 근거 기록은 수업 활동 이름만 씁니다(아이의 AI 마음일기·AI 기록은 쓰지 않습니다).
// · 따옴표(' ') 안의 글만 고치세요.
// ============================================================

import type { AreaId } from './mock';
import type { SheetId } from '../ui/ActivitySheet';

export const STUDENT_NAME = '하람';

// ---------- 1. 반 전체 목표 ----------

export const CLASS_GOAL = {
  label: '반 전체 목표 · 11월',
  text: '속상한 마음을 말로 표현하기',
  from: '학급 사회정서학습 계획에서',
};

// ---------- 2. 지원 활동 3가지 (AI 추천 1 + 다른 추천 2) ----------

export type ActivityId = 'sentence' | 'breath' | 'weather';
/** 시간 자리: 처음 추천은 아침 활동, 「시간 바꾸기」를 하면 종례 */
export type Slot = 'morning' | 'closing';

export const SLOT = {
  morning: { time: '아침 활동 10분', method: '하람이 개별', confirmNote: '하람이 개별 · 담임과 1:1' },
  closing: { time: '종례 5분', method: '반 전체 + 개별 확인', confirmNote: '반 전체 · 하람이는 끝난 뒤 개별 확인' },
} as const;

export type Basis = { label: string; area: AreaId };

export type Activity = {
  id: ActivityId;
  /** 다른 추천 목록·확정 화면에 쓰는 짧은 이름 */
  name: string;
  /** 확정 화면 큰 글씨에 쓰는 아주 짧은 이름 */
  short: string;
  title: Record<Slot, string>;
  desc: Record<Slot, string>;
  basis: Basis[];
  /** 「자료 찾기」로 학급 자료실에서 찾는 자료 */
  material: { name: string; sheet: SheetId; where: string };
  /** 지금 시작하지 않을 때 「더 준비할 조건」에 적는 것 */
  needs: string;
};

export const ACTIVITIES: Record<ActivityId, Activity> = {
  sentence: {
    id: 'sentence',
    name: '「마음 한 문장」 말하기',
    short: '「마음 한 문장」',
    title: { morning: '아침 활동 10분, 「마음 한 문장」 말하기', closing: '종례 5분, 「마음 한 문장」 돌아가며 말하기' },
    desc: {
      morning: '하람이와 담임이 1:1로, 오늘 마음을 한 문장으로 말해 봐요.',
      closing: '반 전체가 함께 하고, 하람이는 끝난 뒤 담임이 한 번 더 물어요.',
    },
    basis: [
      { label: '몸 따라 마음 따라', area: 'self' },
      { label: '마음 용어 만나기', area: 'mind' },
    ],
    material: { name: '마음 용어 카드', sheet: 'mood', where: '(학급 자료실) · 2학년' },
    needs: '마음 용어 카드 준비',
  },
  breath: {
    id: 'breath',
    name: '숨 고르기 뒤 한 문장 말하기',
    short: '숨 고르기 뒤 한 문장',
    title: { morning: '아침 활동 10분, 숨 고르기 뒤 한 문장 말하기', closing: '종례 5분, 숨 고르기 뒤 한 문장 말하기' },
    desc: {
      morning: '하람이와 숨을 세 번 고른 뒤, 지금 마음을 한 문장으로 말해 봐요.',
      closing: '반 전체가 숨을 세 번 고르고 한 문장씩 말해요. 하람이는 끝난 뒤 담임이 한 번 더 물어요.',
    },
    basis: [
      { label: '날아라 연', area: 'self' },
      { label: '몸 따라 마음 따라', area: 'self' },
    ],
    material: { name: '날아라 연 활동지', sheet: 'kite', where: '(학급 자료실) · 2학년' },
    needs: '필요: 숨 고르기 순서 익히기',
  },
  weather: {
    id: 'weather',
    name: '짝과 마음 날씨 나누기',
    short: '짝과 마음 날씨',
    title: { morning: '아침 활동 10분, 짝과 마음 날씨 나누기', closing: '종례 5분, 짝과 마음 날씨 나누기' },
    desc: {
      morning: '짝에게 오늘 마음 날씨를 말하고, 까닭을 한 가지 들려줘요.',
      closing: '반 전체가 짝과 마음 날씨를 나누고, 하람이는 끝난 뒤 담임이 한 번 더 물어요.',
    },
    basis: [
      { label: '마음 용어 만나기', area: 'mind' },
      { label: '놀이 짝꿍 시간', area: 'relation' },
    ],
    material: { name: '무드미터 카드', sheet: 'mood', where: '(학급 자료실) · 2학년' },
    needs: '필요: 짝 정하기, 활동지 준비',
  },
};

/** 다른 추천 목록 순서. 「더 준비할 조건」은 이 순서에서 지금 고른 것이 아닌 첫 활동을 씁니다. */
export const ALT_ORDER: ActivityId[] = ['breath', 'weather', 'sentence'];
export const PREP_ORDER: ActivityId[] = ['weather', 'breath', 'sentence'];

export const INITIAL_PLAN = { activity: 'sentence' as ActivityId, slot: 'morning' as Slot };

// ---------- 3. 학부모와 상의할 것 ----------

export const PARENT_TOPIC = { text: '집에서 쓰는 마음 말 맞추기', when: '다음 상담 때' };

// ---------- 4. AI와 계획 다듬기 (각본) ----------

export type ChipId = 'time' | 'easy' | 'material';

export const CHAT_CHIPS: { id: ChipId; label: string }[] = [
  { id: 'time', label: '시간 바꾸기' },
  { id: 'easy', label: '더 쉬운 활동' },
  { id: 'material', label: '자료 찾기' },
];

/** 칩을 누르면 교사 말풍선에 들어갈 문장 (지금 시간 자리에 따라 다름) */
export function chipRequest(chip: ChipId, slot: Slot): string {
  if (chip === 'time') {
    return slot === 'morning' ? '아침엔 시간이 없어. 종례 때 반 전체로 할 수 있게 바꿔 줘' : '다시 아침 활동 때 하람이 혼자 하는 걸로 돌려 줘';
  }
  if (chip === 'easy') return '하람이가 하기에 조금 더 쉬운 활동으로 바꿔 줘';
  return '쓸 만한 활동 자료도 찾아 줘';
}

/** 직접 쓴 요청을 가까운 칩으로 고릅니다. 맞는 것이 없으면 null. */
export const CHIP_KEYWORDS: { id: ChipId; words: string[] }[] = [
  { id: 'material', words: ['자료', '활동지', '카드', '찾아'] },
  { id: 'easy', words: ['쉬운', '쉽게', '쉬웠', '어려', '간단', '부담'] },
  { id: 'time', words: ['시간', '아침', '종례', '점심', '쉬는', '반 전체', '전체', '다 같이', '같이'] },
];

export const AI_TEXT = {
  greeting: '반 전체 목표와 하람이 수업 활동 기록으로 지원 하나를 추천했어요. 학급 사정에 맞게 바꾸고 싶은 것을 말해 주세요.',
  toClosing: '시간을 종례 5분, 방법을 반 전체로 바꾸고 하람이는 끝난 뒤 담임이 한 번 더 묻도록 했어요.',
  toMorning: '시간을 아침 활동 10분으로 옮기고, 하람이와 담임이 1:1로 하도록 바꿨어요.',
  toBreath: '말하기 전에 숨을 세 번 고르는 단계를 넣었어요. 「날아라 연」에서 숨 고르기를 적은 기록을 근거로 했어요.',
  alreadyEasy: '지금 계획이 추천 가운데 가장 쉬운 활동이에요. 시간을 줄이고 싶으면 「시간 바꾸기」를 눌러 주세요.',
  material: (name: string) => `학급 자료실에서 「${name}」를 찾았어요. 왼쪽에 넣어 두었어요.`,
  swap: (name: string) => `${name}로 바꿨어요. 시간과 방법은 그대로 두었어요.`,
  clarify: '지금은 시간 바꾸기, 더 쉬운 활동, 자료 찾기를 도와드릴 수 있어요. 아래 칩을 눌러 보세요.',
  undone: '되돌렸어요.',
  liked: '반영했어요.',
};

export const CONFIRM_NOTE = '계획이 저장되고 과업이 끝나요. 다음 수업 활동 조정(연계 기능)은 이번 프로토타입에서 다루지 않아요.';
export const DONE_NOTE = '계획을 저장했어요. 다음 수업 활동 조정(연계 기능)은 이번 프로토타입에서 다루지 않아요.';
