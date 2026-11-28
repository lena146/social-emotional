// ============================================================
// v04.ts — 과업 #4 생활 속 실천과 돌아보기 (학부모 「실천」 탭) 표시용 고정 예시 · 피그마 v0.4 「11/29 안」
//
// · 학생은 가상의 하람입니다. 오늘은 10월 30일 금요일, 방향은 10월 상담에서 이어받습니다.
// · 학부모 화면 안에서만 쓰는 고정 데이터입니다. 교사 화면과 주고받지 않습니다.
// · AI는 부모의 말이 옳은지 판정하지 않고, 아이나 부모를 유형으로 나누지 않습니다.
// ============================================================

import type { CharacterName } from '../ui/index.ts'

export const STUDENT_NAME = '하람'
export const TODAY_LABEL = '10월 30일 금요일'

// ---------- 4-1 오늘의 실천 ----------

export type DayMark = 'said' | 'later' | 'silent'

/** 이번 주(월~일). 오늘은 30일. */
export const WEEK: { day: number; dow: string; mark?: DayMark; today?: boolean }[] = [
  { day: 26, dow: '월', mark: 'said' },
  { day: 27, dow: '화', mark: 'later' },
  { day: 28, dow: '수' },
  { day: 29, dow: '목', mark: 'said' },
  { day: 30, dow: '금', today: true },
  { day: 31, dow: '토' },
  { day: 1, dow: '일' },
]
export const WEEK_SUMMARY = '3번 · 말로 꺼낸 날 2번'

/** 이번 주 띠의 동그라미 색 */
export const WEEK_FILL: Record<DayMark, string> = { said: '#a8e3cf', later: '#cdbdfb', silent: '#e8e4ee' }

export const DIRECTION = { label: '10월 상담에서 정한 방향', text: '속상할 때 기다린 뒤 몸 느낌 묻기' }

export type SceneId = 'bed' | 'meal' | 'play'

export const SCENES: { id: SceneId; image: Extract<CharacterName, `scene-${string}`>; title: string; full: string; desc: string }[] = [
  { id: 'bed', image: 'scene-bed', title: '잠들기 전 이야기', full: '잠들기 전 이야기 시간', desc: '속상했던 일과 그때 몸 느낌 묻기' },
  { id: 'meal', image: 'scene-meal', title: '저녁 식사 시간', full: '저녁 식사 시간', desc: '부모님이 먼저 오늘 마음 들려주기' },
  { id: 'play', image: 'scene-play', title: '놀이 시간', full: '놀이 시간', desc: '놀이가 끝난 뒤 같이 숨 고르기' },
]

/** 알림 종 (버튼동작안 A-1: 알림 목록 → 누르면 그 탭으로) */
export const NOTICES = [
  { id: 'counsel', text: '선생님이 보낸 상담 자료가 있어요', when: '어제', to: '/new/s2/parent' },
  { id: 'report', text: '새 리포트가 도착했어요', when: '10월 27일', to: '/new/parent' },
]

// ---------- 4-2 반응 남기기 ----------

export type ReactionId = DayMark | 'skipped'

export const REACTIONS: { id: ReactionId; face: Extract<CharacterName, `emo-${string}`> | null; label: string }[] = [
  { id: 'said', face: 'emo-joy', label: '마음을 말했어요' },
  { id: 'later', face: 'emo-calm', label: '조금 뒤에 말했어요' },
  { id: 'silent', face: 'emo-bored', label: '말하지 않았어요' },
  { id: 'skipped', face: null, label: '오늘은 못 했어요' },
]

export const CHILD_WORDS_PLACEHOLDER = '"목이 꽉 막혔는데 지금은 괜찮아."'

// ---------- 4-3 돌아보기 ----------

export const MONTH = { year: 2026, month: 10, label: '10월' }

/**
 * 10월 실천 기록. 합계는 피그마 그대로 8번 · 말한 날 4번.
 * 날짜는 실제 2026년 10월 달력(30일 금요일)과 4-1 이번 주 띠에 맞췄습니다.
 */
export const MONTH_LOG: Record<number, DayMark> = {
  6: 'said',
  8: 'later',
  13: 'silent',
  15: 'said',
  20: 'later',
  // 이번 주(4-1 띠와 같은 값)
  26: 'said',
  27: 'later',
  29: 'said',
}

export const DOT: Record<DayMark, string> = { said: '#5fc79f', later: '#a88df5', silent: '#c9c4d4' }

export const LEGEND: { id: DayMark; label: string }[] = [
  { id: 'said', label: '말했어요' },
  { id: 'later', label: '조금 뒤에' },
  { id: 'silent', label: '말하지 않았어요' },
]

export const REFLECT_QUESTION = `${STUDENT_NAME}이가 마음을 말로 꺼낸 건 어떤 때였나요?`

// ---------- 4-4 다음 정하기 ----------

export const WEEK_REVIEW = {
  chip: '이번 주 돌아보기',
  title: '실천 3번, 마음을 말로 꺼낸 날 2번',
  desc: '남긴 반응으로 AI가 정리했어요. 맞는 것만 골라 주세요.',
}

export type NextOption = { id: string; title: string; desc: string; swap?: { from: string; to: string } }

export const NEXT_GROUPS: { id: 'keep' | 'change'; title: string; sub: string; char: CharacterName; options: NextOption[] }[] = [
  {
    id: 'keep',
    title: '계속 살릴 점',
    sub: '이번 주에 잘 통했어요',
    char: 'cast-kongi',
    options: [
      { id: 'k1', title: '재촉하지 않고 기다리기', desc: `10분 기다린 날, ${STUDENT_NAME}이가 먼저 "목이 꽉 막혔는데 지금은 괜찮아."라고 말했어요.` },
      { id: 'k2', title: '잠들기 전 이야기 시간', desc: '이야기가 가장 길었던 때예요 · 3번 중 2번' },
    ],
  },
  {
    id: 'change',
    title: '다르게 해 볼 점',
    sub: '말 한마디만 바꿔도 달라져요',
    char: 'cast-mongi',
    options: [
      {
        id: 'c1',
        title: '"몸이 어땠어?"로 묻기',
        desc: '이유를 바로 물은 날은 말이 줄었어요. 몸 느낌을 물으면 대답이 쉬워요.',
        swap: { from: '"왜 속상했어?"', to: '"몸이 어땠어?"' },
      },
      { id: 'c2', title: '내 마음 먼저 들려주기', desc: '부모님이 먼저 말하면 따라 말하기 쉬워요.' },
    ],
  },
]

export const NEXT_PICK_IDS = NEXT_GROUPS.flatMap((group) => group.options.map((option) => option.id))
/** AI 초안에서 처음 골라 둔 것(피그마 그대로) */
export const DEFAULT_PICKS = ['k1', 'k2', 'c1']

export type NextPractice = {
  scene: SceneId
  title: string
  chips: string[]
  steps: string[]
  /** 학부모 앱에 고정으로 보이는 안내 한 줄(교사 화면과 연결되지 않음) */
  school?: string
}

/** 다음 주 실천 후보. 오늘 고른 장면이 아닌 것부터 보여 주고 「다른 실천으로 바꾸기」로 돌립니다. */
export const NEXT_PRACTICES: NextPractice[] = [
  {
    scene: 'meal',
    title: '저녁 식사 시간, 부모님이 먼저 오늘 마음 들려주기',
    chips: ['5분', '주 3번', '식탁에서'],
    steps: ['"엄마는 오늘 ~해서 뿌듯했어." 먼저 한 문장', `${STUDENT_NAME}이가 마음 낱말 하나 고르기`, '고른 낱말로 한 문장 듣고 "그랬구나"'],
    school: '학교에서도 같은 걸 해요 · 종례 「마음 한 문장」',
  },
  {
    scene: 'play',
    title: '놀이 시간, 놀이가 끝난 뒤 같이 숨 고르기',
    chips: ['3분', '주 2번', '거실에서'],
    steps: ['놀이를 마치면 "같이 숨 세 번 쉬자." 먼저 시작', '숨 고른 뒤 "지금 몸은 어때?" 묻기', '대답이 없으면 조금 기다렸다가 "그랬구나"'],
  },
  {
    scene: 'bed',
    title: '잠들기 전 이야기 시간, 몸 느낌 먼저 물어보기',
    chips: ['10분', '매일', '잠자리에서'],
    steps: ['불 끄기 전 "오늘 몸이 무거웠던 때 있었어?" 묻기', '대답을 재촉하지 않고 함께 누워 기다리기', '들은 말을 그대로 한 번 되말해 주기'],
  },
]

export const TEACHER_QUESTION_PLACEHOLDER = '예: 말하지 않을 때 얼마나 더 기다리면 좋을까요?'
