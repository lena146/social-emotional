import type { AreaId } from '../data/mock.ts'
import type { SheetId } from '../ui/ActivitySheet.tsx'

/**
 * 교사 #1(리포트) 화면 v0.4 표시용 고정 데이터 (피그마 v0.4 「1-1 ~ 1-4」 문구 그대로).
 * - 교사 화면에서만 씁니다. 학부모 화면은 이 파일을 읽지 않고, 교사 화면도 학부모 화면에 아무것도 넘기지 않습니다.
 * - 기록 자체(RECORDS)와 초안 문장(DRAFT)은 data/mock.ts를 그대로 쓰고, 여기에는 화면에 보이는 꼬리표·까닭·한 줄만 둡니다.
 */

/** 기록 종류 이름 (1-1 「기록 종류 작품 7 · 관찰 메모 2 · 실천 1」). */
export type RecordKind = '학생 작품' | '관찰 메모' | '실천 다짐'

export type RecordMeta = {
  kind: RecordKind
  /** 「학생 작품 · 10/2」처럼 보이는 날짜 */
  date: string
  /** 핵심 기록 카드 위 작은 줄 (실천 다짐은 「한 달」) */
  pickDate?: string
  /** 「고른 까닭」 (핵심 기록 카드·원문 서랍) */
  why: string
  /** AI가 처음부터 고르지 않은 까닭 (영역 칸에서 체크가 풀려 있을 때 보임) */
  skipped?: string
}

export const RECORD_META: Record<string, RecordMeta> = {
  r01: { kind: '학생 작품', date: '10/2', why: '마음을 낱말로 고른 까닭까지 적었어요.' },
  r02: { kind: '관찰 메모', date: '10/8', why: '공을 받고 지금 마음을 짧게 말한 장면이에요.' },
  r09: { kind: '학생 작품', date: '10/15', why: '마음을 돌보는 방법을 그림으로 나타냈어요.' },
  r03: { kind: '학생 작품', date: '10/14', why: '몸의 느낌을 그림에 직접 표시했어요.' },
  r04: { kind: '학생 작품', date: '10/22', why: '스트레스를 날리는 방법을 직접 적었어요.' },
  r05: { kind: '학생 작품', date: '10/24', why: '숨 고르기를 따라 해 본 기록이에요.', skipped: '내용이 짧아 뺐어요' },
  r08: { kind: '관찰 메모', date: '10/27', why: '10/6, 10/16 기록과 이어지는 장면이에요.' },
  r07: { kind: '학생 작품', date: '10/20', why: '친구 4명의 응답이 함께 있어요.' },
  r06: { kind: '학생 작품', date: '10/16', why: '짝에게 "같이 하자"를 읽어 준 기록이에요.' },
  r10: { kind: '실천 다짐', date: '10/1~10/30', pickDate: '한 달', why: '21일 동안 이어진 기록이에요.' },
  r11: { kind: '관찰 메모', date: '10/6', why: '모둠 친구들과 구령을 맞춰 다시 해낸 장면이에요.' },
}

export function recordLabel(id: string) {
  const meta = RECORD_META[id]
  return meta ? `${meta.kind} · ${meta.date}` : ''
}

/** 핵심 기록 카드의 활동지 그림. 그림이 없는 관찰 메모는 글 카드로 보입니다. */
export const PICK_SHEET: Record<string, SheetId> = {
  r01: 'mood',
  r03: 'body',
  r04: 'kite',
  r06: 'belt',
  r07: 'clover',
  r08: 'memo',
  r09: 'meal',
  r10: 'garden',
}

/** 1-2 영역 카드: 이 영역 한 줄 · 배운 것 · 대표 활동지. */
export const AREA_V4: Record<AreaId, { one: string; learned: string; sheet: SheetId }> = {
  mind: { one: '자기 마음을 낱말과 그림으로 구체적으로 나타내요.', learned: '마음을 나타내는 낱말 알기', sheet: 'mood' },
  self: { one: '몸의 느낌으로 마음을 알아차리기 시작했어요.', learned: '몸의 신호로 감정 알아차리기', sheet: 'body' },
  relation: { one: '친구를 기다려 주고, 짝에게 먼저 말을 건네기 시작했어요.', learned: '친구의 좋은 점을 찾아 말로 전하기', sheet: 'clover' },
  community: { one: '맡은 일을 한 달 동안 이어서 했어요.', learned: '우리 반을 위해 내가 할 일 정하기', sheet: 'garden' },
}

/** 문장 출처 칩 옆에 붙는 짧은 꼬리표 (누를 수 없음). */
export const SENTENCE_EXTRA: Record<string, string> = {
  s12: '비슷한 장면 3회',
  s14: '친구 4명의 응답',
  s15: '21일 기록',
}

/** 1-3 「출처 더하기」: 같은 모습이 보인 기록 (문장 → 기록 + 한 줄). */
export const SOURCE_SUGGEST: Record<string, { recordId: string; line: string }> = {
  s05: { recordId: 'r02', line: '마음 공 굴리기 · "조금 떨려요"라고 말함' },
  s07: { recordId: 'r04', line: '날아라 연 · 숨 세 번 쉬기를 적음' },
  s12: { recordId: 'r06', line: '친구 Belt · 짝에게 "같이 하자"고 말함' },
  s14: { recordId: 'r06', line: '친구 Belt · 짝에게 "같이 하자"고 말함' },
  s15: { recordId: 'r11', line: '짐바짐바 협동 놀이 · 구령 맞춰 함께 옮김' },
}

/** 1-3 원문 줄 종류: 다른 아이 이름 · 가정 이야기 · 그대로. */
export type OriginLine =
  | { kind: 'name'; name: string; text: string }
  | { kind: 'home'; text: string }
  | { kind: 'ok'; text: string }

/**
 * 원문에 다른 아이 정보가 함께 있는 기록 (교사만 봄).
 * 여기 없는 기록은 원문 줄을 모두 「그대로」로 보여 줍니다.
 */
export const ORIGIN_LINES: Record<string, OriginLine[]> = {
  r07: [
    { kind: 'name', name: '민서', text: '기다려 줘서 고마워' },
    { kind: 'name', name: '도윤', text: '놀이 규칙을 잘 설명해 줘' },
    { kind: 'name', name: '지안', text: '같이 놀자고 먼저 말해 줘' },
    { kind: 'ok', text: '잘 웃어 · 친절해' },
  ],
}

/** 1-2 한 달 요약 세 칸의 근거 줄 (고칠 수 없음). */
export const SUMMARY_V4 = {
  head: '마음을 꼼꼼히 표현하고 친구를 기다려 줄 줄 알아요. 이제 먼저 다가가기 시작했어요.',
  points: [
    {
      label: '특징',
      text: '마음을 그림과 낱말로 꼼꼼하게 나타내요. 몸 그림과 마음 밥상에 자기 느낌을 구체적으로 적었어요.',
      base: '마음 건강 · 자기 인식·조절 기록 4건에서',
    },
    {
      label: '돋보인 점',
      text: '짝 놀이에서 친구 차례를 기다려 주고, 맡은 화분 물 주기를 한 달 동안 해냈어요.',
      base: '긍정적 관계 · 건강한 공동체 기록 3건에서',
    },
    {
      label: '기대되는 점',
      text: '월말에 짝에게 먼저 함께하자고 말하기 시작했어요. 여럿이 있을 때의 모습은 11월에 이어서 살펴봐요.',
      base: '긍정적 관계 기록 3건에서',
    },
  ],
}

/** 1-2 기록 지도 아래 「AI가 읽은 내용」. */
export const MAP_NOTE =
  '건강한 공동체는 매일 하는 화분 물 주기 기록이라 날이 많아요. 자기 인식·조절은 수업이 4번이라 기록도 4일이에요.'

/** 1-2 「기록에서 보인 특별한 점」 강점 두 칸. */
export const STRENGTH_V4 = [
  { sentenceId: 's17', character: 'str-wait' as const, name: '기다려 주기', base: '기록 2건 · 친구 응답 포함', tone: 'bg-lav-t' },
  { sentenceId: 's19', character: 'str-steady' as const, name: '꾸준히 해내기', base: '21일 기록', tone: 'bg-butter-t' },
]

/** 1-2 표현 점검: 부족한 점처럼 읽힐 수 있는 문장과 제안 문장. */
export const EXPRESSION_CHECK = {
  sentenceId: 's20',
  suggestion: '모둠 놀이(10/6)에서는 친구들 놀이를 지켜본 뒤 함께했어요.',
  short: "'시간이 걸려요'",
}

/** 1-2 기록으로 확인되는 변화 (날짜 · 이름). */
export const JOURNEY_V4 = [
  { date: '10/6', label: '지켜보기' },
  { date: '10/16', label: '짝에게 말하기' },
  { date: '10/27', label: '먼저 묻기' },
]

/** 1-2 담임 한마디 기본 문구. */
export const TEACHER_NOTE_V4 =
  '짝 놀이에서 차례를 기다리는 모습을 친구들도 알아본 것 같아요. 11월에는 여럿이 하는 놀이에서도 살펴볼게요.'

/** 1-4 이 리포트로 알 수 있는 범위 기본 문구. */
export const SCOPE_V4 =
  '10월 교실 수업에서 남은 기록 10건으로 만들었어요. 한 달 동안의 장면이지, 하람이를 판단한 내용이 아니에요. 쉬는 시간이나 집에서의 모습과 다를 수 있어요.'
