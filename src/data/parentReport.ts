// ============================================================
// parentReport.ts — 학부모 리포트 v0.4 (Figma 1-5 리포트 받기 · 1-6 활동 자세히)
//
// · 학부모 화면은 이 파일의 고정 예시 데이터만 씁니다. 교사 화면이 저장한 값은 읽지 않습니다.
// · 문체 원칙은 mock.ts와 같습니다: 관찰된 사실만, 해요체, 진단·평가·성격 유형 표현 없음.
// ============================================================

import { CHANGE_JOURNEY, DRAFT, RECOMMENDED_IDS, RECORDS, RECORD_DAYS } from './mock.ts'
import type { AreaId, SelRecord } from './mock.ts'
import type { SheetId } from '../ui/ActivitySheet.tsx'

/** 이 리포트에 담긴 수업 기록 (10건, 고정). */
export const REPORT_RECORDS: SelRecord[] = RECORDS.filter((record) => RECOMMENDED_IDS.includes(record.id))
export const REPORT_RECORD_MAP = new Map(REPORT_RECORDS.map((record) => [record.id, record]))

export const REPORT_META = `10월 수업 기록 ${REPORT_RECORDS.length}건 · 담임 선생님 확인 10/30`

/** 한 달 요약 (특징 · 돋보인 점 · 기대되는 점). */
export const SUMMARY = {
  headline: DRAFT.find((sentence) => sentence.id === 's01')!.text,
  points: [
    { key: 'trait', label: '특징', basis: '작품 4건에서', text: '마음을 그림과 낱말로 꼼꼼하게 나타내요.' },
    {
      key: 'strength',
      label: '돋보인 점',
      basis: '기록 3건에서',
      text: '짝 놀이에서 친구 차례를 기다려 주고, 화분 물 주기를 한 달 동안 해냈어요.',
    },
    { key: 'hope', label: '기대되는 점', basis: '관찰 3건에서', text: '월말에 짝에게 먼저 함께하자고 말하기 시작했어요.' },
  ],
} as const

export type SummaryKey = (typeof SUMMARY.points)[number]['key']

/**
 * 이번 달 한눈에: 세 칸. 앞 두 칸은 누르면 한 달 요약의 같은 줄로 가고,
 * 「마음 가꾸기」 칸은 실천 탭의 오늘의 실천(4-1)으로 갑니다. 이름은 실천 탭의 오늘 해 볼 실천과 같습니다.
 * 세 칸은 옆으로 넘기는 줄이라 두 칸이 보이고 셋째 칸이 살짝 보입니다.
 */
export type GlanceTile = { label: string; name: string; character: 'str-wait' | 'str-approach' | 'cast-mongi'; tone: string } & (
  | { target: SummaryKey; to?: undefined }
  | { to: string; target?: undefined }
)
export const GLANCE: GlanceTile[] = [
  { target: 'strength', label: '돋보인 점', name: '기다려 주기', character: 'str-wait', tone: 'bg-lav-t' },
  { target: 'hope', label: '기대되는 점', name: '먼저 다가가기', character: 'str-approach', tone: 'bg-mint-t' },
  { to: '/new/s4/parent', label: '마음 가꾸기', name: '잠들기 전 이야기', character: 'cast-mongi', tone: 'bg-peach-t' },
]

/** 네 영역에서 본 하람이 (옆으로 넘기는 카드). 「어떤 활동에서 보였나요」는 firstRecordId의 활동 자세히로 갑니다. */
export const AREA_CARDS: {
  area: AreaId
  sheet: SheetId
  headline: string
  body: string
  firstRecordId: string
  activityLabel: string
}[] = [
  {
    area: 'mind',
    sheet: 'mood',
    headline: '자기 마음을 또렷하게 말해요',
    body: "기분을 '좋다·싫다'로 뭉뚱그리지 않고, '서운해요'처럼 딱 맞는 낱말을 골라 표현해요.",
    firstRecordId: 'r01',
    activityLabel: '마음 용어 만나기 외 2',
  },
  {
    area: 'self',
    sheet: 'body',
    headline: '몸의 신호로 마음을 알아채요',
    body: '속상할 때 몸이 어떻게 달라지는지 알아차리고, 숨 고르기로 마음을 가라앉히는 방법을 알고 있어요.',
    firstRecordId: 'r03',
    activityLabel: '몸 따라 마음 따라 외 1',
  },
  {
    area: 'relation',
    sheet: 'clover',
    headline: '친구를 기다려 줄 줄 알아요',
    body: "친구들이 꼽은 하람이의 장점은 '기다려 줘'예요. 월말에는 짝에게 먼저 함께하자고 다가가기 시작했어요.",
    firstRecordId: 'r07',
    activityLabel: '장점 네잎클로버 외 2',
  },
  {
    area: 'community',
    sheet: 'garden',
    headline: '맡은 일을 끝까지 해내요',
    body: '우리 반을 위해 맡은 화분 물 주기를 한 달 내내 잊지 않고 이어 갔어요.',
    firstRecordId: 'r10',
    activityLabel: '함께 가꿔요 외 1',
  },
]

/** 영역 → 이 영역의 리포트 기록 (AI 「어떤 기록?」 답에 씀). */
export const AREA_RECORD_IDS: Record<AreaId, string[]> = {
  mind: ['r01', 'r02', 'r09'],
  self: ['r03', 'r04'],
  relation: ['r07', 'r08', 'r06'],
  community: ['r10', 'r11'],
}

/** 기록으로 보이는 변화. */
export const CHANGE = {
  steps: CHANGE_JOURNEY.steps.map((step) => {
    const record = RECORDS.find((item) => item.id === step.recordId)!
    const [, month, day] = record.date.split('-')
    return { label: step.label, date: `${Number(month)}/${Number(day)}` }
  }),
  text: '친구들 곁에서 지켜보던 하람이가, 월말에는 짝에게 먼저 "같이 해도 돼?"라고 물었어요. 짝과 둘이 있을 때의 장면이에요.',
}

export const TEACHER_WORD = {
  title: '담임 선생님 한마디',
  text: '짝 놀이에서 차례를 기다리는 모습을 친구들도 알아본 것 같아요. 11월에는 여럿이 하는 놀이에서도 살펴볼게요.',
  note: '기록이 아니라 선생님의 생각이에요',
}

export const SCOPE = {
  title: '이 리포트로 알 수 있는 범위',
  text: `10월 교실 수업 기록 ${REPORT_RECORDS.length}건으로 만들었어요. 쉬는 시간이나 집에서의 모습은 담기지 않았어요.`,
  link: '더 확인할 내용은 누구에게 어떻게 물어볼지 「AI에게 묻기」에서 알려 드려요 ›',
}

/** 10월 기록 지도 (기본 접힘). */
export const RECORD_MAP = {
  title: '10월 기록 지도',
  days: 31,
  rows: (['mind', 'self', 'relation', 'community'] as AreaId[]).map((area) => ({ area, days: RECORD_DAYS[area] })),
  axis: ['10/1', '10/15', '10/31'],
  note: '색칠한 날은 그 영역의 수업 기록이 남은 날이에요. 칸이 많다고 더 잘한 게 아니에요. 공동체는 매일 하는 화분 물 주기라 날이 많아요.',
}

// ---------- 1-6 활동 자세히 (하람이 작품 7개, 날짜순) ----------

export interface ActivityDetailData {
  recordId: string
  sheet: SheetId
  kind: string // 「하람이 작품 · 몸 그림」의 뒤쪽
  line: string // 활동지 아래 굵은 한 줄
  about: string // 이 활동은
  quotes: { text: string; meaning: string; tone?: 'red' }[] // 하람이의 말, 이런 뜻이에요
  teacherSaw: string
}

const DETAILS: ActivityDetailData[] = [
  {
    recordId: 'r01',
    sheet: 'mood',
    kind: '마음 블럭',
    line: "'서운해요'를 골라 짝이 먼저 간 일을 말했어요.",
    about: '마음 블럭에서 오늘 내 마음에 맞는 낱말을 고르고 그 까닭을 적어 보는 수업이에요. 마음에 이름을 붙이면 말로 나누기 쉬워져요.',
    quotes: [
      { text: '"서운해요"', meaning: '기분을 뭉뚱그리지 않고 지금 마음에 딱 맞는 낱말을 골랐다는 뜻이에요.' },
      { text: '"짝이 먼저 가서"', meaning: '마음이 왜 그런지 까닭까지 스스로 찾아 적었다는 뜻이에요.' },
    ],
    teacherSaw: "마음 블럭에서 오늘 마음으로 '서운해요'를 고르고, 까닭으로 짝이 먼저 간 일을 적었어요.",
  },
  {
    recordId: 'r03',
    sheet: 'body',
    kind: '몸 그림',
    line: '속상할 때 목이 꽉 막힌다고 몸 그림에 표시했어요.',
    about: '마음이 달라질 때 몸에서 느껴지는 신호를 찾아보는 수업이에요. 감정을 알아채야 다스릴 수도 있어요.',
    quotes: [
      { text: '"목이 꽉 막혀요"', meaning: '속상한 마음이 몸으로 어떻게 느껴지는지 스스로 알아챘다는 뜻이에요.', tone: 'red' },
      { text: '"숨을 세 번 쉬어요"', meaning: '마음을 가라앉히는 방법을 하나 알고 있다는 뜻이에요.' },
    ],
    teacherSaw: '속상했던 때를 떠올리며 목과 가슴에 느낌을 표시했어요. 표시한 뒤 숨을 세 번 쉬어 보는 연습도 함께 했어요.',
  },
  {
    recordId: 'r09',
    sheet: 'meal',
    kind: '마음 밥상',
    line: "「마음 밥상」에 화가 가라앉는 '따뜻한 국'을 그렸어요.",
    about: '마음을 돌보는 음식을 밥상에 그려 보며, 기분에 따라 나를 돌보는 방법을 떠올려 보는 수업이에요.',
    quotes: [{ text: '"화가 가라앉는 따뜻한 국"', meaning: '화가 날 때 마음을 가라앉히는 방법을 자기 말로 떠올렸다는 뜻이에요.' }],
    teacherSaw: "기쁠 때 먹는 '기쁘국'과 '무지개밥'을 그리고, 화가 가라앉는 음식으로 '따뜻한 국'을 그렸어요.",
  },
  {
    recordId: 'r07',
    sheet: 'clover',
    kind: '장점 네잎클로버',
    line: "친구들이 '기다려 줘'를 하람이의 장점으로 꼽았어요.",
    about: '친구가 써 준 내 장점을 네잎클로버에 모아 보는 수업이에요. 친구 눈에 비친 나를 알아 가요.',
    quotes: [{ text: '"\'기다려 줘\'가 제일 좋아요"', meaning: '친구들이 알아봐 준 자기 모습을 하람이도 소중하게 여긴다는 뜻이에요.' }],
    teacherSaw:
      "친구들이 써 준 장점 가운데 '기다려 줘'를 가장 마음에 들어 했어요. 짝 놀이에서도 친구 차례를 기다려 주는 모습이 있었어요.",
  },
  {
    recordId: 'r06',
    sheet: 'belt',
    kind: '친구 Belt',
    line: '「친구 Belt」에 내가 자주 쓰는 말로 "같이 하자"를 골랐어요.',
    about: '친구와의 사이를 지키는 말을 골라 친구 Belt에 적어 보는 수업이에요.',
    quotes: [{ text: '"같이 하자"', meaning: '친구에게 함께하자고 건네는 말을 자기 말로 골랐다는 뜻이에요.' }],
    teacherSaw: '친구 Belt에 다섯 가지 말을 적고, 내가 자주 쓰는 말로 "같이 하자"를 골라 짝에게 읽어 주었어요.',
  },
  {
    recordId: 'r04',
    sheet: 'kite',
    kind: '손가락 연',
    line: '「날아라 연」에서 스트레스를 날리는 방법으로 숨 고르기를 적었어요.',
    about: '손가락 연 꼬리에 내 스트레스를 날리는 방법을 적어 보는 수업이에요.',
    quotes: [{ text: '"숨 세 번 쉬고 물 마시기"', meaning: '속상할 때 스스로 해 볼 수 있는 방법을 두 가지 알고 있다는 뜻이에요.' }],
    teacherSaw: '손가락 연 꼬리에 스트레스를 날리는 방법 두 가지를 적었어요.',
  },
  {
    recordId: 'r10',
    sheet: 'garden',
    kind: '실천 다짐',
    line: '교실 화분 물 주기를 맡아 한 달 동안 했어요.',
    about: '실천 다짐을 포스트잇에 붙이고 한 달 동안 이어 가 보는 수업이에요.',
    quotes: [{ text: '"화분에 물 주기"', meaning: '우리 반을 위해 스스로 고른 일을 한 달 동안 이어 갔다는 뜻이에요.' }],
    teacherSaw: "실천 다짐으로 '화분에 물 주기'를 골랐고, 맡은 날마다 잊지 않고 물을 주었어요.",
  },
]

/** 날짜순으로 정렬한 활동 자세히 목록. */
export const ACTIVITY_DETAILS: ActivityDetailData[] = [...DETAILS].sort((a, b) =>
  REPORT_RECORD_MAP.get(a.recordId)!.date.localeCompare(REPORT_RECORD_MAP.get(b.recordId)!.date),
)

/** 「10월 8일」 */
export function longDate(date: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}월 ${Number(day)}일`
}

/** 「10/8」 */
export function shortDate(date: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}/${Number(day)}`
}
