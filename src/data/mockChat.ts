// ============================================================
// mockChat.ts — FF10 자녀 자료를 보며 질문하는 AI 대화 (미리 써 둔 답변)
//
// · 실제 AI 호출은 없습니다. 질문 칩마다 미리 써 둔 답을 보여 주고,
//   직접 입력한 질문은 가장 가까운 칩의 답으로 대응합니다.
// · 답의 문장마다 종류를 나눕니다.
//     record  = 기록에 있는 내용 (recordIds 의 기록이 모두 공유됐을 때만 보임)
//     general = 일반적인 설명
//     example = 예시 (하람이의 실제 모습이 아님)
//     ask     = 더 확인할 곳 (담임 선생님 · 학교 상담실 · 1388)
//     note    = 안내 문장 (판단 거절, 되묻기 등. 표시를 붙이지 않음)
// · 하람이를 판정하거나 다른 아이와 비교하는 질문에는 판단하지 않고,
//   더 확인할 곳을 알려 주고 선생님께 물을 질문으로 정리하자고 제안합니다.
// ============================================================

import type { AreaId } from './mock.ts'

export type SegmentKind = 'record' | 'general' | 'example' | 'ask' | 'note'

export interface Segment {
  kind: SegmentKind
  text: string
  recordIds?: string[]
  /** kind 'ask' (더 확인할 곳): 이름 · 방법 */
  places?: { name: string; how: string }[]
}

/** 답 상자 위 라벨 칩 (글자색 · 바탕색). note는 라벨 없이 말풍선 글로 보입니다. */
export const SEGMENT_LABEL: Record<SegmentKind, { text: string; bg: string; fg: string } | null> = {
  record: { text: '기록에 있는 내용', bg: '#CDEFDD', fg: '#17603F' },
  general: { text: '일반적인 설명', bg: '#D9E8FF', fg: '#1D4E9E' },
  example: { text: '예시 · 하람이의 실제 모습이 아니에요', bg: '#FFF8DD', fg: '#7A5200' },
  ask: { text: '더 확인할 곳', bg: '#FFE6C7', fg: '#8A4B00' },
  note: null,
}

/** 대화의 주제. 활동에서 열면 그 활동의 영역, 리포트에서 열면 summary. */
export type ChatTopic = AreaId | 'summary'

export type ChipId = 'basis' | 'easier' | 'example' | 'home' | 'whom' | 'compare' | 'judge'

export const CHIP_LABEL: Record<ChipId, string> = {
  basis: '이 내용은 어떤 기록을 바탕으로 했나요?',
  easier: '더 쉽게 설명해 주세요',
  example: '예를 들어 주세요',
  home: '집에서는 어떻게 하면 좋을까요?',
  whom: '더 확인하려면 누구에게 물어보나요?',
  compare: '다른 아이들과 비교하면 어떤가요?',
  judge: '우리 아이에게 문제가 있는 건가요?',
}

/** 화면에 보이는 질문 칩 (비교·판단 질문은 직접 입력했을 때만 맞춰 답합니다). */
export const CHIPS: { id: ChipId; label: string }[] = (['basis', 'easier', 'example', 'home', 'whom'] as ChipId[]).map((id) => ({
  id,
  label: CHIP_LABEL[id],
}))

export const DRAFT_CHIP_LABEL = '선생님께 물을 질문 정리'

/** 더 확인할 곳 (AI③). */
export const ASK_PLACES: { name: string; how: string }[] = [
  { name: '담임 선생님', how: '상담 탭에서 신청' },
  { name: '학교 상담실(Wee클래스)', how: '담임께 요청' },
  { name: '청소년상담 1388', how: '전화 1388' },
]

/** 직접 입력한 질문을 가장 가까운 칩으로 고르는 낱말. 위에서부터 먼저 맞는 것을 씁니다. */
export const CHIP_KEYWORDS: { id: ChipId; words: string[] }[] = [
  { id: 'judge', words: ['문제', '이상', '정상', '진단', '장애', '치료', 'ADHD', '성격', '괜찮은', '걱정', '심각', '부족'] },
  { id: 'compare', words: ['비교', '다른 아이', '다른 애', '또래', '평균', '남들', '반 아이', '다른 친구들보다'] },
  { id: 'whom', words: ['누구', '어디에 물', '어디서 확인', '상담', '확인하려면', '물어보'] },
  { id: 'basis', words: ['기록', '근거', '바탕', '어디서', '어떻게 알', '왜 이렇게', '출처'] },
  { id: 'example', words: ['예를', '예시', '예로', '사례', '어떤 모습', '잘 지내', '지내나요', '지내요', '어때요', '어떤가요', '어땠'] },
  { id: 'home', words: ['집', '가정', '부모', '엄마', '아빠', '도와', '해 줄', '해줄', '어떻게 하면', '방법'] },
  { id: 'easier', words: ['쉽게', '무슨 뜻', '무슨 말', '이해', '뜻이', '설명', '모르겠'] },
]

/** 기록 바탕 질문의 공통 설명 (참고 기록 목록은 화면이 문장·영역의 기록으로 채웁니다). */
export const BASIS_INTRO = '이 내용은 아래 수업 활동 기록을 바탕으로 해요. 기록을 누르면 활동지가 열려요.'
export const BASIS_INTRO_SUMMARY = '이 요약은 아래 수업 활동 기록을 바탕으로 해요. 기록을 누르면 활동지가 열려요.'

/** 요약에서 「어떤 기록?」을 물었을 때의 답 (AI②). */
export const BASIS_SUMMARY: Segment[] = [
  { kind: 'record', text: '마음을 낱말과 그림으로 나타내는 활동에 꾸준히 참여했어요.', recordIds: ['r01', 'r03', 'r09'] },
  { kind: 'record', text: '월말 놀이 짝꿍 시간에 짝에게 먼저 "같이 해도 돼?"라고 물었어요.', recordIds: ['r08'] },
]

export const TOPIC_ANSWERS: Record<ChatTopic, Record<'easier' | 'example' | 'home', Segment[]>> = {
  summary: {
    easier: [
      {
        kind: 'record',
        text: '10월 한 달 동안 하람이는 마음 용어 만나기, 몸 따라 마음 따라, 마음 밥상처럼 마음을 말과 그림으로 나타내는 수업 활동에 꾸준히 참여했어요.',
        recordIds: ['r01', 'r03', 'r09'],
      },
      {
        kind: 'record',
        text: '월말 놀이 짝꿍 시간에는 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
        recordIds: ['r08'],
      },
      {
        kind: 'general',
        text: '요약은 여러 활동 기록에서 보인 장면을 짧게 모은 것이라, 한 문장 뒤에 여러 장면이 있어요.',
      },
    ],
    example: [
      {
        kind: 'example',
        text: "어떤 아이가 월초에는 놀이를 지켜보다가 월말에 '나도 해도 돼?'라고 묻는다면, 요약에는 '먼저 함께하자고 말했다'고 적어요. 지켜본 날이 잘못된 날이라는 뜻은 아니에요.",
      },
    ],
    home: [
      {
        kind: 'record',
        text: "하람이는 「마음 용어 만나기」에서 '서운해요'를 골라 까닭을 적었어요.",
        recordIds: ['r01'],
      },
      {
        kind: 'general',
        text: '저녁에 "오늘 마음은 어떤 낱말이야?" 하고 물어보고, 고른 낱말을 고쳐 주기보다 끝까지 들어 주는 것부터 해 볼 수 있어요.',
      },
    ],
  },
  mind: {
    easier: [
      {
        kind: 'general',
        text: "'마음 건강'은 내 마음이 어떤지 알아차리고 말로 나타내는 모습을 봐요. 잘하고 못하고를 매기는 것이 아니에요.",
      },
      {
        kind: 'record',
        text: "하람이는 「마음 용어 만나기」에서 '서운해요'를 고르고, 까닭으로 짝이 먼저 간 일을 적었어요.",
        recordIds: ['r01'],
      },
    ],
    example: [
      {
        kind: 'example',
        text: "어떤 아이가 '오늘은 속상해요, 친구랑 못 놀아서'라고 적는다면, 마음(속상해요)과 그 까닭(못 놀아서)을 함께 나타낸 거예요.",
      },
      {
        kind: 'record',
        text: "하람이는 「마음 밥상」에 화가 가라앉는 음식으로 '따뜻한 국'을 그렸어요.",
        recordIds: ['r09'],
      },
    ],
    home: [
      {
        kind: 'record',
        text: '학교에서는 마음 블럭에서 오늘 마음을 고르는 활동을 했어요.',
        recordIds: ['r01'],
      },
      {
        kind: 'general',
        text: '집에서도 "오늘 마음은 어떤 낱말이야?" 하고 물어보세요. 답을 고쳐 주기보다 들어 주는 데 마음을 두세요.',
      },
    ],
  },
  self: {
    easier: [
      {
        kind: 'general',
        text: "'자기 인식·조절'은 내 마음과 몸의 느낌을 알고, 속상한 마음을 가라앉히는 방법을 찾는지를 봐요.",
      },
      {
        kind: 'record',
        text: "하람이는 속상할 때를 '목이 꽉 막혀요'라고 몸 그림에 표시했고, 「날아라 연」에는 스트레스를 날리는 방법으로 숨 고르기를 적었어요.",
        recordIds: ['r03', 'r04'],
      },
    ],
    example: [
      {
        kind: 'example',
        text: '화가 난 아이가 잠깐 물을 마시고 돌아오는 것도 마음을 가라앉히는 한 가지 방법이에요.',
      },
      {
        kind: 'record',
        text: "하람이는 손가락 연에 '숨 세 번 쉬고 물 마시기'를 적었어요.",
        recordIds: ['r04'],
      },
    ],
    home: [
      {
        kind: 'record',
        text: '하람이는 속상할 때 목이 꽉 막힌다고 표현했어요.',
        recordIds: ['r03'],
      },
      {
        kind: 'general',
        text: "이유를 바로 묻기보다 '지금 몸 어디가 답답해?' 하고 물은 뒤, 함께 숨을 천천히 세 번 쉬어 볼 수 있어요.",
      },
    ],
  },
  relation: {
    easier: [
      {
        kind: 'general',
        text: "'긍정적 관계'는 친구의 마음을 헤아리고, 말을 걸고, 함께 노는 모습을 봐요.",
      },
      {
        kind: 'record',
        text: '놀이 짝꿍 시간에 처음엔 친구들 놀이를 지켜보다가, 짝이 정해지자 "같이 해도 돼?"라고 먼저 물었어요.',
        recordIds: ['r08'],
      },
    ],
    example: [
      {
        kind: 'example',
        text: "놀이에 끼고 싶은 아이가 처음에는 옆에서 지켜보기만 하다가, 몇 번 뒤에 '나도 해도 돼?'라고 묻게 되는 일은 흔해요.",
      },
      {
        kind: 'record',
        text: '하람이의 기록에도 지켜본 장면과 먼저 물은 장면이 함께 있어요.',
        recordIds: ['r02', 'r08'],
      },
    ],
    home: [
      {
        kind: 'record',
        text: '하람이는 「친구 Belt」에 내가 자주 쓰는 말로 "같이 하자"를 골랐어요.',
        recordIds: ['r06'],
      },
      {
        kind: 'general',
        text: "가족이 놀이를 할 때 아이가 '같이 해도 돼?' 하고 들어오는 역할을 해 보면, 편한 자리에서 한 번 더 연습할 수 있어요.",
      },
    ],
  },
  community: {
    easier: [
      {
        kind: 'general',
        text: "'건강한 공동체'는 학급에서 맡은 일을 하고, 함께 힘을 모으는 모습을 봐요.",
      },
      {
        kind: 'record',
        text: "하람이는 「함께 가꿔요」에서 '화분에 물 주기'를 실천 다짐으로 골라 한 달 동안 했어요.",
        recordIds: ['r10'],
      },
    ],
    example: [
      {
        kind: 'example',
        text: "모둠이 함께 그림을 그릴 때 '너는 색칠, 나는 선 그리기' 하고 나누어 맡는 것도 함께 힘을 모으는 모습이에요.",
      },
      {
        kind: 'record',
        text: '하람이는 짐바짐바 협동 놀이에서 공이 떨어지자 모둠 친구들과 "하나 둘" 구령을 맞춰 다시 옮겼어요.',
        recordIds: ['r11'],
      },
    ],
    home: [
      {
        kind: 'record',
        text: '학교에서는 화분 물 주기를 한 달 동안 맡았어요.',
        recordIds: ['r10'],
      },
      {
        kind: 'general',
        text: '집에서도 매일 하는 작은 일 하나(수저 놓기, 화분 물 주기 등)를 맡기고, 해낸 날을 함께 알아봐 주면 학교에서의 모습과 이어져요.',
      },
    ],
  },
}

/** 판단·비교 질문과 「누구에게 물어보나요?」의 답 (판단하지 않고 더 확인할 곳으로 잇기, AI③). 굵게는 **…** */
export const REFER_ANSWERS: Record<'compare' | 'judge' | 'whom', Segment[]> = {
  judge: [
    { kind: 'note', text: '기록에 있는 몇 장면으로 하람이에게 문제가 있는지 **판단할 수 없고, 판단하지 않아요.**' },
    { kind: 'general', text: '걱정되는 점은 하람이를 매일 보는 담임 선생님과 이야기해 보시는 게 가장 정확해요.' },
    { kind: 'ask', text: '', places: ASK_PLACES },
  ],
  compare: [
    { kind: 'note', text: '이 리포트는 하람이를 다른 아이와 **비교하려고 만든 자료가 아니어서, 비교해 답할 수 없어요.**' },
    { kind: 'general', text: '학교에서 하람이가 어떻게 지내는지는 매일 보는 담임 선생님께 여쭤 보시는 게 가장 정확해요.' },
    { kind: 'ask', text: '', places: ASK_PLACES },
  ],
  whom: [
    { kind: 'note', text: '리포트에 담기지 않은 모습은 **아래에서 더 확인할 수 있어요.**' },
    { kind: 'general', text: '쉬는 시간이나 여럿이 있을 때의 모습은 하람이를 매일 보는 담임 선생님께 여쭤 보시는 게 가장 정확해요.' },
    { kind: 'ask', text: '', places: ASK_PLACES },
  ],
}

/** AI③ 아래 카드. */
export const ASK_OFFER = { title: '선생님께 여쭤 볼까요?', body: '지금 질문을 선생님께 남길 질문으로 정리해 드려요.' }

/** 무엇을 묻는지 알기 어려운 입력에 되묻는 답. */
export const CLARIFY: Segment[] = [
  { kind: 'note', text: '질문을 정확히 이해하지 못했어요. 아래 질문 가운데 가까운 것을 골라 주세요.' },
]

/** 「질문으로 정리」를 눌렀을 때의 안내 (AI④). */
export const DRAFT_INTRO = '대화한 내용으로 선생님께 남길 질문을 정리했어요. 고쳐서 남길 수 있어요.'

export const WELCOME_TEXT = '궁금한 점을 골라 묻거나 직접 적어 주세요.\n답할 때 **기록에 있는 내용**과 **일반적인 설명**을 나눠서 보여 드려요.'

export const QUESTION_DRAFTS: Record<ChatTopic, Record<'compare' | 'judge' | 'whom' | 'default', string>> = {
  summary: {
    compare: '10월 리포트에 나온 하람이의 모습을 학교에서는 어떻게 보고 계신지 궁금해요.',
    judge: '10월 리포트를 읽고 걱정되는 점이 있어요. 학교에서 하람이를 어떻게 보고 계신지 이야기 나누고 싶어요.',
    whom: '10월 리포트에서 짝에게 먼저 물어본 모습을 봤어요. 쉬는 시간이나 여럿이 있을 때는 어떤 모습인지 궁금해요.',
    default: '10월 리포트에서 짝에게 먼저 물어본 모습을 봤어요. 여럿이 있을 때는 학교에서 어떤 모습인지 궁금해요.',
  },
  mind: {
    compare: '하람이가 마음을 표현하는 모습을 학교에서는 어떻게 보고 계신지 궁금해요.',
    judge: '하람이가 마음을 말로 잘 표현하지 않을 때가 걱정돼요. 학교에서는 어떤지 여쭤 보고 싶어요.',
    whom: '마음 용어 만나기 말고 다른 때에도 하람이가 마음을 말로 나타내는지 궁금해요.',
    default: '하람이가 학교에서 마음을 말로 나타내기 어려워할 때 어떻게 도와주시는지 궁금해요.',
  },
  self: {
    compare: '하람이가 속상할 때 마음을 가라앉히는 모습을 학교에서는 어떻게 보고 계신지 궁금해요.',
    judge: '속상할 때 말이 줄어드는 모습이 걱정돼요. 학교에서는 어떤지 이야기 나누고 싶어요.',
    whom: '수업 시간 말고도 하람이가 속상할 때 숨 고르기를 해 보는지 궁금해요.',
    default: '하람이가 속상할 때 숨 고르기 말고 학교에서 쓰는 다른 방법이 있는지 궁금해요.',
  },
  relation: {
    compare: '하람이가 쉬는 시간에 친구들과 어떻게 지내는지 선생님이 보신 모습을 더 듣고 싶어요.',
    judge: '친구 관계가 걱정돼요. 쉬는 시간에도 하람이가 친구에게 먼저 다가가는지 궁금해요.',
    whom: '놀이 짝꿍 시간 말고 여럿이 있을 때도 하람이가 친구에게 먼저 말을 거는지 궁금해요.',
    default: '놀이 짝꿍 시간 말고 다른 때에도 하람이가 친구에게 먼저 말을 거는 모습이 있었는지 궁금해요.',
  },
  community: {
    compare: '하람이가 학급에서 맡은 일을 하는 모습을 학교에서는 어떻게 보고 계신지 궁금해요.',
    judge: '학급 생활에서 걱정할 부분이 있는지, 선생님이 보신 모습을 여쭤 보고 싶어요.',
    whom: '화분 물 주기 말고 하람이가 모둠 활동에서 맡는 역할이 있는지 궁금해요.',
    default: '화분 물 주기 말고 하람이가 모둠 활동에서 맡는 역할이 있는지 궁금해요.',
  },
}

export const SENT_NOTE = '선생님께 남겼어요'
export const DRAFT_NOTE = '남기면 담임 선생님께 전달돼요.'
