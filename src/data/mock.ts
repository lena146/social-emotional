// ============================================================
// mock.ts — 프로토타입(S1 정보 공유 및 이해)용 가상 데이터 (v0.3)
//
// · 모든 인물·장면·문장은 연구용으로 새로 지은 가상의 내용입니다.
// · 기록은 「수업 활동지」와 「교사 관찰 메모」만 씁니다. 아이가 AI에 쓴 기록(마음일기 등)은 넣지 않습니다.
// · 활동 이름은 실제 사회정서학습 수업 활동(마음 용어 만나기, 몸 따라 마음 따라 …)에서 가져오고,
//   문장은 그대로 베끼지 않고 새로 썼습니다.
// · 이 파일만 고치면 화면의 내용이 바뀝니다. 따옴표(' ') 안의 글만 고치세요.
// · 문체 원칙: 관찰된 사실만 씁니다. 진단·평가·성격 유형 표현은 쓰지 않습니다. 리포트 문장은 해요체.
// ============================================================

// ---------- 1. 영역 (한국형 사회정서교육 4영역) ----------

export type AreaId = 'mind' | 'self' | 'relation' | 'community';

export interface Area {
  id: AreaId;
  label: string; // 화면에 보이는 이름
  short: string; // 좁은 곳(태그, 그래프)에 쓰는 짧은 이름
  parentHint: string; // 학부모 화면에서 영역 이름 아래에 보여 주는 한 줄 설명
  competencies: string[]; // 이 영역에 속하는 핵심역량
}

export const AREAS: Area[] = [
  {
    id: 'mind',
    label: '마음 건강',
    short: '마음 건강',
    parentHint: '자기 마음 상태를 알아차리고, 마음을 돌보는 방법을 찾는 모습',
    competencies: ['마음건강 인식 및 관리'],
  },
  {
    id: 'self',
    label: '자기 인식·조절',
    short: '자기',
    parentHint: '자기 감정과 몸의 느낌을 알고, 속상한 마음을 다루는 모습',
    competencies: ['자기인식', '자기관리'],
  },
  {
    id: 'relation',
    label: '긍정적 관계',
    short: '관계',
    parentHint: '친구의 마음을 헤아리고, 말을 걸고, 함께 노는 모습',
    competencies: ['관계인식', '관계관리'],
  },
  {
    id: 'community',
    label: '건강한 공동체',
    short: '공동체',
    parentHint: '학급에서 맡은 일을 하고, 함께 힘을 모으는 모습',
    competencies: ['공동체 가치의 인식 및 관리'],
  },
];

// ---------- 2. 학생·학급·수신자 ----------

export const STUDENT = {
  name: '하람', // 가상의 이름
  grade: 2,
  classLabel: '2학년 4반',
  teacher: '담임교사',
};

export const PERIOD = {
  label: '10월',
  start: '2026-10-01',
  end: '2026-10-31',
};

export const REPORT_SHARED_DATE = '2026-10-30';

export const GUARDIANS = [
  { id: 'g1', label: '보호자 1', checked: true },
  { id: 'g2', label: '보호자 2', checked: true },
];

// ---------- 3. 한 달 기록 (수업 활동 11건) ----------

export type RecordType = '활동 결과물' | '관찰 메모' | '개별 자료';

export interface SelRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weekday: string;
  type: RecordType;
  activity: string; // 수업 활동 이름 (학부모 화면의 '활동 태그'로도 쓰임)
  context: string; // 언제·어떤 수업의 기록인지
  content: string; // 활동지 내용 또는 교사 관찰 메모 (문장마다 한 줄로 보임)
  childWords?: string; // 아이가 활동지에 직접 쓴 표현
  area: AreaId; // 교사가 확정한 영역
  aiSuggestedArea: AreaId; // AI가 나눠 둔 영역
  competency: string;
  shareDefault: boolean; // 학부모에게 근거 자료로 보여 줄지의 기본값
}

export const RECORDS: SelRecord[] = [
  {
    id: 'r01',
    date: '2026-10-01',
    weekday: '목',
    type: '활동 결과물',
    activity: '마음 용어 만나기',
    context: '창체 시간, 마음 블럭에서 오늘 내 마음을 고르고 까닭을 적는 활동지',
    content: "마음 블럭에서 '서운해요'를 골랐다. 까닭 칸에 짝이 먼저 간 일을 적었다.",
    childWords: '짝이 먼저 가서',
    area: 'mind',
    aiSuggestedArea: 'mind',
    competency: '마음건강 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r02',
    date: '2026-10-06',
    weekday: '화',
    type: '관찰 메모',
    activity: '마음 공 굴리기',
    context: '창체 시간, 공을 받은 사람이 지금 마음을 말하는 놀이',
    content:
      '처음 두 번은 공을 받고 친구들을 지켜보다가 다음 친구에게 넘겼다. 세 번째에 공을 받자 "조금 떨려요"라고 짧게 말했다.',
    area: 'mind',
    aiSuggestedArea: 'mind',
    competency: '마음건강 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r03',
    date: '2026-10-08',
    weekday: '목',
    type: '활동 결과물',
    activity: '몸 따라 마음 따라',
    context: '통합교과 시간, 속상할 때 몸의 느낌을 몸 그림에 표시하는 활동지',
    content: '속상했던 때를 떠올리며 목과 가슴에 표시했다. 표시한 곳마다 느낌을 적었다.',
    childWords: '목이 꽉 막혀요. 가슴이 쿵쾅쿵쾅. 숨을 세 번 쉬어요.',
    area: 'self',
    aiSuggestedArea: 'self',
    competency: '자기인식',
    shareDefault: true,
  },
  {
    id: 'r04',
    date: '2026-10-20',
    weekday: '화',
    type: '활동 결과물',
    activity: '날아라 연',
    context: '창체 시간, 손가락 연에 내 스트레스를 날리는 방법을 적는 활동지',
    content: '손가락 연 꼬리에 스트레스를 날리는 방법 두 가지를 적었다.',
    childWords: '숨 세 번 쉬고 물 마시기',
    area: 'self',
    aiSuggestedArea: 'self',
    competency: '자기관리',
    shareDefault: true,
  },
  {
    id: 'r05',
    date: '2026-10-26',
    weekday: '월',
    type: '관찰 메모',
    activity: '숨 고르기 연습',
    context: '아침 활동 시간, 수업 시작 전 다 함께 하는 숨 고르기',
    content: '눈을 감고 숨을 세 번 천천히 쉬었다. 끝난 뒤 짝과 함께 다음 활동을 준비했다.',
    area: 'self',
    aiSuggestedArea: 'self',
    competency: '자기관리',
    shareDefault: true,
  },
  {
    id: 'r06',
    date: '2026-10-16',
    weekday: '금',
    type: '활동 결과물',
    activity: '우정 꽉! 친구 Belt',
    context: '국어 시간, 관계를 지키는 말을 골라 친구 Belt에 적는 활동지',
    content: '친구 Belt에 다섯 가지 말을 적었다. 내가 자주 쓰는 말로 "같이 하자"를 골라 짝에게 읽어 주었다.',
    childWords: '같이 하자',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계관리',
    shareDefault: true,
  },
  {
    id: 'r07',
    date: '2026-10-14',
    weekday: '수',
    type: '활동 결과물',
    activity: '장점 네잎클로버',
    context: '놀이 짝꿍, 마음 짝꿍 수업, 친구가 써 준 장점을 네잎클로버에 모으는 활동지',
    content: "친구들이 써 준 장점 네 가지(잘 웃어, 친절해, 기다려 줘, 설명 잘해)를 붙였다. 그 가운데 '기다려 줘'가 제일 좋다고 적었다.",
    childWords: '"기다려 줘"가 제일 좋아요',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계인식',
    shareDefault: true,
  },
  {
    id: 'r08',
    date: '2026-10-27',
    weekday: '화',
    type: '관찰 메모',
    activity: '놀이 짝꿍 시간',
    context: '통합교과 시간, 짝과 세계 놀이를 함께 하는 놀이 짝꿍 시간',
    content:
      '처음엔 친구들 놀이를 곁에서 지켜보았다. 짝이 정해지자 "같이 해도 돼?"라고 먼저 물었다. 놀이 규칙을 짝에게 천천히 설명해 주었다.',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계관리',
    shareDefault: true,
  },
  {
    id: 'r09',
    date: '2026-10-13',
    weekday: '화',
    type: '활동 결과물',
    activity: '마음 밥상',
    context: '마음 건강, 마음 먹기 수업, 마음을 돌보는 음식을 밥상에 그리는 활동지',
    content: "마음 밥상에 기쁠 때 먹는 '기쁘국'과 '무지개밥'을 그렸다. 화가 가라앉는 음식으로 '따뜻한 국'을 그렸다.",
    childWords: '화가 가라앉는 따뜻한 국',
    area: 'mind',
    aiSuggestedArea: 'mind',
    competency: '마음건강 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r10',
    date: '2026-10-30',
    weekday: '금',
    type: '활동 결과물',
    activity: '함께 가꿔요',
    context: '(몸과 마음을) 함께 가꿔요 수업, 실천 다짐 포스트잇과 한 달 실천 기록',
    content: "실천 다짐 포스트잇에 '화분에 물 주기'를 붙였다. 한 달 동안 맡은 날마다 교실 화분에 물을 주었다.",
    childWords: '화분에 물 주기',
    area: 'community',
    aiSuggestedArea: 'community',
    competency: '공동체 가치의 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r11',
    date: '2026-10-23',
    weekday: '금',
    type: '관찰 메모',
    activity: '짐바짐바 협동 놀이',
    context: '체육 시간, 모둠이 큰 천을 함께 잡고 공을 옮기는 협동 놀이',
    content: '공이 떨어지자 모둠 친구들과 "하나 둘" 구령을 맞춰 다시 옮겼다. 끝까지 천을 놓지 않고 함께했다.',
    area: 'community',
    aiSuggestedArea: 'community',
    competency: '공동체 가치의 인식 및 관리',
    shareDefault: true,
  },
];

/** 기록 → 활동지 그림(src/ui/ActivitySheet). 그림이 없는 기록은 글로만 보여 줍니다. */
export const SHEET_BY_RECORD: Record<string, 'mood' | 'body' | 'kite' | 'meal' | 'clover' | 'belt' | 'garden' | 'memo'> = {
  r01: 'mood',
  r03: 'body',
  r04: 'kite',
  r06: 'belt',
  r07: 'clover',
  r08: 'memo',
  r09: 'meal',
  r10: 'garden',
};

/** T1a 「AI가 고른 핵심 기록 5」 (네 영역이 고루 담기도록). T1d 「학부모에게 보일 활동 기록」에도 씁니다. */
export const AI_PICKS = ['r01', 'r03', 'r08', 'r07', 'r10'];

/** AI가 리포트에 담자고 추천한 기록 (처음 선택값, 「추천대로 담기」). 숨 고르기 연습(r05)만 뺍니다. */
export const RECOMMENDED_IDS = RECORDS.filter((r) => r.id !== 'r05').map((r) => r.id);

/** T1a 영역 칸 안의 표시 이름(관찰 메모는 뒤에 「· 관찰 메모」를 붙임)과 순서. */
export const AREA_RECORD_ORDER: Record<AreaId, string[]> = {
  mind: ['r01', 'r02', 'r09'],
  self: ['r03', 'r04', 'r05'],
  relation: ['r08', 'r07', 'r06'],
  community: ['r10', 'r11'],
};

/** 기록 원문을 한 줄씩 나눕니다(출처 확인 화면). */
export function recordLines(record: SelRecord): string[] {
  return record.content.split(/(?<=다\.)\s+/).filter(Boolean);
}

// ---------- 4. AI 리포트 초안 (미리 써 둔 것) ----------
//
// 화면 규칙
// · 문장은 근거 기록(evidenceIds) 가운데 하나라도 선택되어 있으면 초안에 나타납니다.
// · needsAll 이 true 인 문장은 근거 기록이 모두 선택되어 있을 때만 나타납니다.
//   ('변화'는 앞뒤 기록이 모두 있어야 말할 수 있기 때문입니다.)
// · quote 는 출처 원문에서 이 문장의 근거가 되는 줄입니다(출처 확인 화면에서 강조).

export type SectionId =
  | 'summary'
  | 'area-mind'
  | 'area-self'
  | 'area-relation'
  | 'area-community'
  | 'strengths'
  | 'difficulties'
  | 'changes'
  | 'wishes';

export interface DraftSentence {
  id: string;
  section: SectionId;
  text: string;
  evidenceIds: string[];
  needsAll?: boolean;
  quote?: string;
}

export const SECTION_LABELS: Record<SectionId, string> = {
  summary: '한 달 요약',
  'area-mind': '마음 건강',
  'area-self': '자기 인식·조절',
  'area-relation': '긍정적 관계',
  'area-community': '건강한 공동체',
  strengths: '확인된 강점',
  difficulties: '시간이 필요한 부분',
  changes: '기록으로 확인되는 변화',
  wishes: '아이가 표현한 관심과 바람',
};

/** 한 달 요약 아래 세 줄 (11/28 고객 코멘트: 특징·돋보인 점·기대되는 점이 드러나게). */
export const SUMMARY_POINTS: { label: string; text: string }[] = [
  { label: '특징', text: '마음을 그림과 낱말로 꼼꼼하게 나타내요. 몸 그림과 마음 밥상에 자기 느낌을 구체적으로 적었어요.' },
  { label: '돋보인 점', text: '짝 놀이에서 친구 차례를 기다려 주고, 맡은 화분 물 주기를 한 달 동안 해냈어요.' },
  { label: '기대되는 점', text: '월말에 짝에게 먼저 함께하자고 말하기 시작했어요. 여럿이 있을 때도 먼저 말을 꺼내는 모습이 기대돼요.' },
];

export const DRAFT: DraftSentence[] = [
  // 한 달 요약
  {
    id: 's01',
    section: 'summary',
    text: '마음을 꼼꼼히 표현하고 친구를 기다려 줄 줄 알아요. 이제 먼저 다가가기 시작했어요.',
    evidenceIds: ['r01', 'r03', 'r09', 'r08'],
  },

  // 마음 건강
  {
    id: 's05',
    section: 'area-mind',
    text: "「마음 용어 만나기」에서 '서운해요'를 골라 짝이 먼저 간 일을 말했어요.",
    evidenceIds: ['r01'],
    quote: "마음 블럭에서 '서운해요'를 골랐다.",
  },
  {
    id: 's06',
    section: 'area-mind',
    text: "「마음 밥상」에 화가 가라앉는 '따뜻한 국'을 그렸어요.",
    evidenceIds: ['r09'],
    quote: "화가 가라앉는 음식으로 '따뜻한 국'을 그렸다.",
  },

  // 자기 인식·조절
  {
    id: 's07',
    section: 'area-self',
    text: '「몸 따라 마음 따라」에서 속상할 때 목이 꽉 막힌다고 몸 그림에 표시했어요.',
    evidenceIds: ['r03'],
    quote: '속상했던 때를 떠올리며 목과 가슴에 표시했다.',
  },
  {
    id: 's08',
    section: 'area-self',
    text: '「날아라 연」에서 스트레스를 날리는 방법으로 숨 고르기를 적었어요.',
    evidenceIds: ['r04'],
    quote: '손가락 연 꼬리에 스트레스를 날리는 방법 두 가지를 적었다.',
  },

  // 긍정적 관계
  {
    id: 's12',
    section: 'area-relation',
    text: '「놀이 짝꿍」 시간에 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
    evidenceIds: ['r08'],
    quote: '짝이 정해지자 "같이 해도 돼?"라고 먼저 물었다.',
  },
  {
    id: 's14',
    section: 'area-relation',
    text: "「장점 네잎클로버」에서 친구들이 '기다려 줘'를 하람이의 장점으로 꼽았어요.",
    evidenceIds: ['r07'],
    quote: "친구들이 써 준 장점 네 가지(잘 웃어, 친절해, 기다려 줘, 설명 잘해)를 붙였다.",
  },

  // 건강한 공동체
  {
    id: 's15',
    section: 'area-community',
    text: '「함께 가꿔요」에서 교실 화분 물 주기를 맡아 한 달 동안 했어요.',
    evidenceIds: ['r10'],
    quote: '한 달 동안 맡은 날마다 교실 화분에 물을 주었다.',
  },

  // 확인된 강점 (행동 이름은 STRENGTHS)
  {
    id: 's17',
    section: 'strengths',
    text: '짝 놀이에서 친구 차례를 기다려 줘요.',
    evidenceIds: ['r07', 'r08'],
  },
  {
    id: 's19',
    section: 'strengths',
    text: '화분 물 주기를 한 달 동안 했어요.',
    evidenceIds: ['r10'],
  },

  // 시간이 필요한 부분
  {
    id: 's20',
    section: 'difficulties',
    text: '여럿이 있을 때 먼저 말을 꺼내기까지 시간이 걸려요.',
    evidenceIds: ['r02', 'r08'],
  },

  // 기록으로 확인되는 변화 — 세 기록이 모두 선택되어야 나타남 (단계는 CHANGE_JOURNEY)
  {
    id: 's22',
    section: 'changes',
    text: '「마음 공 굴리기」에서는 지켜보다가, 「친구 Belt」에서 짝에게 말하고, 「놀이 짝꿍」 시간에는 먼저 물었어요.',
    evidenceIds: ['r02', 'r06', 'r08'],
    needsAll: true,
  },
];

/** 「확인된 강점」 문장 → 강점 캐릭터와 행동 이름. 아이를 유형으로 부르지 않고 행동 이름만 씁니다. */
export const STRENGTHS: { sentenceId: string; character: 'str-wait' | 'str-steady'; name: string }[] = [
  { sentenceId: 's17', character: 'str-wait', name: '기다려 주기' },
  { sentenceId: 's19', character: 'str-steady', name: '꾸준히 해내기' },
];

/** 「기록으로 확인되는 변화」 여정 (마지막 단계가 지금 모습). */
export const CHANGE_JOURNEY = {
  sentenceId: 's22',
  steps: [
    { label: '지켜보기', recordId: 'r02' },
    { label: '짝에게 말하기', recordId: 'r06' },
    { label: '먼저 묻기', recordId: 'r08' },
  ],
};

/** 10월 기록 지도: 영역별로 활동 기록이 남은 날(일). 1인 1역처럼 매일 남는 기록도 포함합니다. */
export const RECORD_DAYS: Record<AreaId, number[]> = {
  mind: [1, 6, 8, 13, 15, 20, 22, 27],
  self: [8, 10, 17, 24],
  relation: [6, 16, 21, 27, 30],
  community: [2, 3, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17, 20, 21, 22, 23, 24, 27, 28, 29, 30],
};

// ---------- 5. 학부모 화면: 이번 달 활동 카드 (4-B) ----------
// 교사 공유 화면의 「학부모에게 보일 활동 기록 5」(AI_PICKS)와 같은 기록·같은 순서입니다.

export interface ParentActivity {
  recordId: string;
  sentenceId: string; // 교사가 이 문장을 고치면 카드 한 줄도 고친 문장으로 바뀝니다.
  line: string; // 카드에 보이는 한 줄
  when: string; // 활동 자세히: 시기 · 수업
  teacherSaw: string; // 선생님이 본 모습
  learned: string; // 이 활동에서 배운 것
}

export const PARENT_ACTIVITIES: ParentActivity[] = [
  {
    recordId: 'r01',
    sentenceId: 's05',
    line: "'서운해요'를 골라 짝이 먼저 간 일을 말했어요.",
    when: '10월 첫째 주 · 마음 용어 만나기 수업',
    teacherSaw: "마음 블럭에서 오늘 마음으로 '서운해요'를 고르고, 까닭으로 짝이 먼저 간 일을 적었어요.",
    learned: '내 마음에 맞는 낱말 찾아 말하기',
  },
  {
    recordId: 'r03',
    sentenceId: 's07',
    line: '속상할 때 목이 꽉 막힌다고 몸 그림에 표시했어요.',
    when: '10월 둘째 주 · 몸 따라 마음 따라 수업',
    teacherSaw: '속상했던 때를 떠올리며 목과 가슴에 느낌을 표시했어요. 표시한 뒤에는 숨을 세 번 쉬어 보는 연습도 함께 했어요.',
    learned: '속상할 때 내 몸에서 일어나는 느낌 알아차리기',
  },
  {
    recordId: 'r08',
    sentenceId: 's12',
    line: '짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
    when: '10월 넷째 주 · 놀이 짝꿍 시간 (선생님 관찰)',
    teacherSaw: '처음엔 친구들 놀이를 곁에서 지켜보다가, 짝이 정해지자 먼저 함께하자고 물었어요. 놀이 규칙도 짝에게 천천히 설명해 주었어요.',
    learned: '친구에게 먼저 다가가 함께하자고 말하기',
  },
  {
    recordId: 'r07',
    sentenceId: 's14',
    line: "친구들이 '기다려 줘'를 하람이의 장점으로 꼽았어요.",
    when: '10월 셋째 주 · 놀이 짝꿍, 마음 짝꿍 수업',
    teacherSaw:
      "친구들이 써 준 장점 가운데 '기다려 줘'를 가장 마음에 들어 했어요. 짝 놀이에서도 친구 차례를 기다려 주는 모습이 있었어요.",
    learned: '친구의 좋은 점을 찾아 말로 전하기',
  },
  {
    recordId: 'r10',
    sentenceId: 's15',
    line: '교실 화분 물 주기를 맡아 한 달 동안 했어요.',
    when: '10월 한 달 · (몸과 마음을) 함께 가꿔요 수업',
    teacherSaw: "실천 다짐으로 '화분에 물 주기'를 골랐고, 맡은 날마다 잊지 않고 물을 주었어요.",
    learned: '우리 반을 위해 내가 할 수 있는 일 꾸준히 하기',
  },
];

// ---------- 6. 학부모 화면: 리포트를 읽는 법 (세 화면 흐름) ----------

export const READING_FLOW = {
  photo: {
    title: "리포트는 '사진 몇 장'이에요",
    body: '수업 활동 중에 찍힌 몇 장면이라, 사진 밖의 하람이는 아직 담기지 않았어요.',
    exampleLabel: '예를 들면',
    // [안쪽 글, 굵게] 순서로 이어 붙입니다.
    example: [
      ['짝에게 먼저 "같이 해도 돼?"라고 물은 장면이 ', ''],
      ['', '사진 안에'],
      [' 있어요. 쉬는 시간이나 집에서도 그런지는 ', ''],
      ['', '사진 밖'],
      ['이에요.', ''],
    ],
  },
  // 고객이 문구를 다시 줄 예정 (v0.3 결정 5). 그때까지 시안 문구 그대로.
  read: {
    title: '이렇게 읽어 주세요',
    sentenceLabel: '리포트 문장',
    sentence: '월말에는 짝에게 먼저 "같이 해도 돼?"라고 물었어요.',
    good: '"수업 활동에서 먼저 다가가 본 적이 있구나."',
    early: '"우리 아이는 친구에게 먼저 다가가는 아이다."',
  },
  count: {
    title: '이 모습은 기록이 몇 번 있었을까요?',
    items: [
      {
        name: '먼저 함께하자고 묻기',
        area: 'relation' as AreaId,
        count: 2,
        countLabel: '기록 2번',
        body: '아직 두 번의 기록이에요. 하람이의 성향인지는 기록이 더 쌓여야 알 수 있어요.',
      },
      {
        name: '맡은 일 꾸준히 하기',
        area: 'community' as AreaId,
        count: 5,
        countLabel: '한 달 내내',
        body: '한 달 동안 꾸준히 기록됐어요.',
      },
    ],
    note: '칸은 점수가 아니라 기록이 남은 횟수예요.',
    ask: '선생님께 물을 질문으로 남기기',
    askDraft: '쉬는 시간에도 하람이가 친구에게 먼저 함께하자고 묻는 모습이 있는지 궁금해요.',
  },
};

/** 학부모 리포트 맨 아래 안내 문구. */
export const REPORT_NOTICE = '학교 수업에서 기록된 사회정서학습 내용이에요. 학업 평가나 심리 상담 결과가 아니에요.';

// ---------- 7. 집에서 해 볼 활동 (공유 리포트에 함께 담김, v0.3 학부모 화면에는 보이지 않음) ----------

export interface HomeActivity {
  id: string;
  title: string;
  how: string; // 이렇게 해 보세요
  why: string; // 학교에서 본 모습과의 연결
  evidenceIds: string[];
}

export const HOME_ACTIVITIES: HomeActivity[] = [
  {
    id: 'h1',
    title: '오늘 마음 한 낱말',
    how: '저녁에 "오늘 마음은 어떤 낱말이야?" 하고 물어보세요. 고른 낱말을 고쳐 주기보다 "그랬구나" 하고 들어 주세요.',
    why: "학교 「마음 용어 만나기」에서 '서운해요'를 골라 까닭을 적었어요.",
    evidenceIds: ['r01'],
  },
  {
    id: 'h2',
    title: '몸 느낌 먼저 묻기',
    how: '아이가 속상해 보일 때 "지금 몸 어디가 답답해?" 하고 물은 뒤, 함께 숨을 천천히 세 번 쉬어 보세요.',
    why: '「몸 따라 마음 따라」에서 속상할 때 목이 꽉 막힌다고 표시했어요.',
    evidenceIds: ['r03'],
  },
  {
    id: 'h3',
    title: '"같이 해도 돼?" 놀이',
    how: '가족이 놀이를 할 때 아이가 "같이 해도 돼?" 하고 들어오는 역할을 해 보게 하세요.',
    why: '「놀이 짝꿍」 시간에 짝에게 먼저 물었어요.',
    evidenceIds: ['r08'],
  },
];

// ---------- 8. 담임의 설명 (공유 리포트에 함께 담기는 기본 문구) ----------

export const TEACHER_NOTE_DEFAULT =
  '하람이는 이번 달 수업 활동에서 마음을 말과 그림으로 나타내 보았어요. 더 알고 싶으신 점은 편하게 물어봐 주세요.';

// ---------- 9. 학부모 화면: 자료 읽는 법 (예전 접기 구역용, v0.3에서는 READING_FLOW) ----------

export const READING_GUIDE = [
  {
    title: '학교 수업 활동의 기록이에요',
    body: '수업 활동지와 선생님의 관찰 메모를 바탕으로 해요. 집에서의 모습과 다를 수 있어요.',
  },
  {
    title: '진단이나 평가가 아니에요',
    body: '아이의 성격이나 상태를 판정하는 자료가 아니에요. 아이를 이해하고 대화하는 데 참고하는 자료예요.',
  },
  {
    title: '한 달 동안의 일부 모습이에요',
    body: '기록으로 남은 장면만 담았어요. 기록되지 않은 날에도 아이는 여러 모습을 보였을 거예요.',
  },
];

// ---------- 10. 학부모 화면: 선생님께 더 여쭤보기 ----------

export const QUESTION_EXAMPLES = [
  '쉬는 시간에도 친구에게 먼저 함께하자고 말하는지 궁금해요.',
  '속상할 때 집에서는 어떻게 도와주면 좋을까요?',
  '다음 달에는 어떤 활동을 하나요?',
];

// ---------- 11. 화면에서 쓰는 계산 함수 ----------

/** 선택된 기록(selectedIds)에 따라 초안에 나타낼 문장만 고릅니다. */
export function visibleSentences(selectedIds: string[]): DraftSentence[] {
  const picked = new Set(selectedIds);
  return DRAFT.filter((s) =>
    s.needsAll
      ? s.evidenceIds.every((id) => picked.has(id))
      : s.evidenceIds.some((id) => picked.has(id)),
  );
}

/** 영역별 기록 건수. */
export function countByArea(records: SelRecord[]): Record<AreaId, number> {
  const counts: Record<AreaId, number> = { mind: 0, self: 0, relation: 0, community: 0 };
  for (const r of records) counts[r.area] += 1;
  return counts;
}

/** 교사가 아직 공유하지 않았을 때 학부모 화면이 쓰는 기본 리포트. */
export function defaultSharedReport() {
  const ids = RECOMMENDED_IDS;
  const sharedRecords = RECORDS.filter((r) => ids.includes(r.id) && r.shareDefault);
  return {
    records: sharedRecords,
    sentences: visibleSentences(sharedRecords.map((r) => r.id)),
    homeActivities: HOME_ACTIVITIES,
    teacherNote: TEACHER_NOTE_DEFAULT,
  };
}

// ---------- 12. 예전 학부모 화면 보조 데이터 (다른 과업이 쓰는 이름 유지) ----------

/** 한 달 흐름 띠의 「이번 달의 한 장면」. */
export const HIGHLIGHT_SCENE = {
  recordId: 'r08',
  caption: '이번 달의 한 장면',
};

export interface ChangeCard {
  id: string;
  sentenceId: string; // DRAFT의 changes 문장
  title: string;
  before: { recordId: string; label: string };
  after: { recordId: string; label: string };
}

export const CHANGE_CARDS: ChangeCard[] = [
  {
    id: 'c1',
    sentenceId: 's22',
    title: '친구에게 다가가기',
    before: { recordId: 'r02', label: '친구들을 지켜보다가 공을 넘김' },
    after: { recordId: 'r08', label: '짝에게 "같이 해도 돼?"라고 먼저 물음' },
  },
];

/** 활동 결과물을 간단한 그림으로 보여 주기 위한 정보 (근거 기록 시트에서 사용). */
export type ArtifactVisual =
  | { kind: 'emotionCard'; label: string }
  | { kind: 'bodyMap'; parts: string[] }
  | { kind: 'notes'; notes: string[] }
  | { kind: 'weather'; label: string }
  | { kind: 'quoteSheet' };

export const ARTIFACT_VISUALS: Record<string, ArtifactVisual> = {
  r01: { kind: 'emotionCard', label: '서운해요' },
  r03: { kind: 'bodyMap', parts: ['목', '가슴'] },
  r07: { kind: 'notes', notes: ['잘 웃어', '친절해', '기다려 줘', '설명 잘해'] },
  r04: { kind: 'quoteSheet' },
  r09: { kind: 'quoteSheet' },
};

/** 날짜순 기록 (한 달 흐름 띠에서 사용). */
export function recordsByDate(records: SelRecord[]): SelRecord[] {
  return [...records].sort((a, b) => a.date.localeCompare(b.date));
}
