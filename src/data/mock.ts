// ============================================================
// mock.ts — 프로토타입(S1 정보 공유 및 이해)용 가상 데이터
//
// · 모든 인물·장면·문장은 연구용으로 새로 지은 가상의 내용입니다.
// · 이 파일만 고치면 화면의 내용이 바뀝니다. 따옴표(' ') 안의 글만 고치세요.
// · 문체 원칙: 관찰된 사실만 씁니다. 진단·평가·성격 유형 표현은 쓰지 않습니다.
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
    parentHint: '자기 마음 상태를 알아차리고, 필요할 때 도움을 구하는 모습',
    competencies: ['마음건강 인식 및 관리'],
  },
  {
    id: 'self',
    label: '자기 인식 및 조절',
    short: '자기',
    parentHint: '자기 감정과 몸의 느낌을 알고, 속상한 마음을 다루는 모습',
    competencies: ['자기인식', '자기관리'],
  },
  {
    id: 'relation',
    label: '타인과 긍정적 관계',
    short: '관계',
    parentHint: '친구의 마음을 헤아리고, 말을 걸고, 다툼을 풀어 가는 모습',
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
  classLabel: '2학년 3반',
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

// ---------- 3. 한 달 기록 (12건) ----------

export type RecordType = '활동 결과물' | '관찰 메모' | '개별 자료';

export interface SelRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weekday: string;
  type: RecordType;
  activity: string; // 활동 태그 (학부모 화면의 '활동 태그'로도 쓰임)
  context: string; // 언제·어떤 상황의 기록인지
  content: string; // 관찰된 장면 또는 결과물 내용
  childWords?: string; // 아이가 직접 쓰거나 말한 표현
  area: AreaId; // 교사가 확정한 영역 (교사 화면에서 바꿀 수 있음)
  aiSuggestedArea: AreaId; // AI가 제안한 분류
  competency: string;
  shareDefault: boolean; // 학부모에게 근거 자료로 보여 줄지의 기본값
}

export const RECORDS: SelRecord[] = [
  {
    id: 'r01',
    date: '2026-10-01',
    weekday: '목',
    type: '활동 결과물',
    activity: '감정 출석부',
    context: '아침 활동 시간, 오늘의 마음 카드를 고르고 이유를 적는 활동',
    content: "'심심해요' 카드를 골랐고, 이유 칸에 한 문장을 적었다.",
    childWords: '쉬는 시간에 할 게 없어서',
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
    activity: '쉬는 시간',
    context: '2교시 뒤 쉬는 시간, 교실 뒤 놀이 공간',
    content:
      '블록 놀이를 하는 친구들 옆에 서서 3~4분 동안 지켜보았다. 한 친구가 쳐다보자 자리로 돌아가 그림을 그렸다. 놀이에 들어가겠다는 말은 하지 않았다.',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계관리',
    shareDefault: true,
  },
  {
    id: 'r03',
    date: '2026-10-08',
    weekday: '목',
    type: '활동 결과물',
    activity: '몸 신호 그리기',
    context: '통합교과 시간, 속상할 때 내 몸의 느낌을 사람 모양 그림에 색칠하는 활동지',
    content: '목과 가슴 부분을 파란색으로 칠하고, 아래 칸에 느낌을 적었다.',
    childWords: '목이 꽉 막혀요. 말이 안 나와요.',
    area: 'self',
    aiSuggestedArea: 'self',
    competency: '자기인식',
    shareDefault: true,
  },
  {
    id: 'r04',
    date: '2026-10-12',
    weekday: '월',
    type: '관찰 메모',
    activity: '모둠 활동',
    context: '국어 시간, 모둠이 함께 이야기 순서를 정하는 활동',
    content:
      '자신이 낸 의견이 모둠에서 정해지지 않자 말없이 고개를 숙였고 눈물이 고였다. 교사가 곁에 가자 수업에서 배운 숨 고르기를 세 번 했고, 5분쯤 뒤 모둠 활동으로 돌아와 그림 그리는 역할을 맡았다.',
    area: 'self',
    // AI는 '모둠'이라는 상황 때문에 관계 영역으로 제안함 → 교사가 확인하고 바꾸는 장면에 사용
    aiSuggestedArea: 'relation',
    competency: '자기관리',
    shareDefault: true,
  },
  {
    id: 'r05',
    date: '2026-10-14',
    weekday: '수',
    type: '개별 자료',
    activity: '담임과의 대화',
    context: '점심시간 뒤, 담임과 둘이 나눈 짧은 대화를 적은 메모',
    content:
      '쉬는 시간에 어떻게 지내는지 묻자 아래와 같이 말했다. 다음 주 짝 놀이 시간에 함께할 짝을 미리 정해 주기로 했다.',
    childWords: '친구들이 싫은 건 아니에요. 같이 하자고 말하는 게 떨려요.',
    area: 'mind',
    aiSuggestedArea: 'mind',
    competency: '마음건강 인식 및 관리',
    // 아이와 담임 둘만의 대화이므로 기본값은 '보여 주지 않음' → 교사가 공유 단계에서 직접 결정
    shareDefault: false,
  },
  {
    id: 'r06',
    date: '2026-10-16',
    weekday: '금',
    type: '관찰 메모',
    activity: '짝 놀이',
    context: '통합교과 시간, 짝과 함께 새로운 손뼉 놀이를 만드는 활동',
    content:
      '짝과 번갈아 가며 새 동작을 제안했고, 끝날 때까지 함께했다. 짝이 순서를 틀리자 아래와 같이 말하고 처음부터 다시 시작했다.',
    childWords: '괜찮아, 다시 하자.',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계관리',
    shareDefault: true,
  },
  {
    id: 'r07',
    date: '2026-10-19',
    weekday: '월',
    type: '활동 결과물',
    activity: '장점 쪽지 나누기',
    context: '국어 시간, 친구의 좋은 점을 쪽지에 써서 주고받는 활동',
    content:
      "친구들에게 받은 쪽지 세 장: '설명을 천천히 잘 해 줘', '그림을 잘 그려', '내가 늦어도 기다려 줘'. 활동 뒤 소감 칸에 한 문장을 적었다.",
    childWords: '내가 기다려 주는 걸 친구가 알아서 기뻤다.',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계인식',
    shareDefault: true,
  },
  {
    id: 'r08',
    date: '2026-10-21',
    weekday: '수',
    type: '관찰 메모',
    activity: '쉬는 시간',
    context: '3교시 뒤 쉬는 시간, 교실 뒤 놀이 공간',
    content:
      '블록 놀이를 하는 친구들에게 다가가 아래와 같이 물었다. 친구들이 자리를 내주었고, 종이 칠 때까지 함께 탑을 쌓았다. 먼저 묻는 모습은 이번 달 들어 처음 관찰되었다.',
    childWords: '나도 같이 해도 돼?',
    area: 'relation',
    aiSuggestedArea: 'relation',
    competency: '관계관리',
    shareDefault: true,
  },
  {
    id: 'r09',
    date: '2026-10-22',
    weekday: '목',
    type: '관찰 메모',
    activity: '술래 놀이',
    context: '체육 시간 술래 놀이, 그리고 다음 날 아침',
    content:
      '잡혔는지 아닌지를 두고 한 친구와 생각이 달라 서로 목소리가 커졌다. 스스로 놀이에서 나와 벤치에 앉아 숨 고르기를 한 뒤 다시 들어갔다. 다음 날 아침 그 친구에게 먼저 다가가 아래와 같이 말했고, 둘은 쉬는 시간에 함께 놀았다.',
    childWords: '어제 내가 소리쳐서 미안해.',
    area: 'self',
    aiSuggestedArea: 'self',
    competency: '자기관리',
    shareDefault: true,
  },
  {
    id: 'r10',
    date: '2026-10-26',
    weekday: '월',
    type: '활동 결과물',
    activity: '마음 날씨 일기',
    context: '주 1회, 한 주의 마음을 날씨로 나타내고 글로 쓰는 활동',
    content: "오늘의 마음 날씨를 '해가 조금 나옴'으로 그렸고, 아래와 같이 썼다.",
    childWords:
      '쉬는 시간에 블록을 같이 했다. 내일도 하고 싶다. 내가 말할 때 끝까지 들어주면 좋겠다.',
    area: 'mind',
    aiSuggestedArea: 'mind',
    competency: '마음건강 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r11',
    date: '2026-10-28',
    weekday: '수',
    type: '관찰 메모',
    activity: '1인 1역',
    context: '학급 1인 1역(화분 물 주기), 한 달 동안의 모습',
    content:
      '맡은 요일마다 빠짐없이 화분에 물을 주었다. 함께 맡은 친구가 결석한 날에는 그 몫도 하겠다고 먼저 말했다.',
    area: 'community',
    aiSuggestedArea: 'community',
    competency: '공동체 가치의 인식 및 관리',
    shareDefault: true,
  },
  {
    id: 'r12',
    date: '2026-10-30',
    weekday: '금',
    type: '활동 결과물',
    activity: '협동 놀이',
    context: '통합교과 시간, 모둠이 큰 천을 함께 잡고 공을 옮기는 놀이 뒤에 쓴 소감',
    content:
      "놀이 중 공이 두 번 떨어지자 모둠 친구들에게 '천천히 하자'고 말했다. 놀이 뒤 소감 칸에 아래와 같이 적었다.",
    childWords: "혼자 하면 공이 떨어진다. 다 같이 '하나 둘' 하니까 됐다.",
    area: 'community',
    aiSuggestedArea: 'community',
    competency: '공동체 가치의 인식 및 관리',
    shareDefault: true,
  },
];

// ---------- 4. AI 리포트 초안 (미리 써 둔 것) ----------
//
// 화면 규칙
// · 문장은 근거 기록(evidenceIds) 가운데 하나라도 선택되어 있으면 초안에 나타납니다.
// · needsAll 이 true 인 문장은 근거 기록이 모두 선택되어 있을 때만 나타납니다.
//   ('변화'는 앞뒤 기록이 모두 있어야 말할 수 있기 때문입니다.)
// · 구역 안에 나타낼 문장이 하나도 없으면 그 구역은 숨깁니다.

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
}

export const SECTION_LABELS: Record<SectionId, string> = {
  summary: '한 달 요약',
  'area-mind': '마음 건강',
  'area-self': '자기 인식 및 조절',
  'area-relation': '타인과 긍정적 관계',
  'area-community': '건강한 공동체',
  strengths: '확인된 강점',
  difficulties: '시간이 필요한 부분',
  changes: '기록으로 확인되는 변화',
  wishes: '아이가 표현한 관심과 바람',
};

export const DRAFT: DraftSentence[] = [
  // 한 달 요약
  {
    id: 's01',
    section: 'summary',
    text: '하람이는 10월 한 달 동안 자기 마음을 글과 그림으로 나타내는 활동에 꾸준히 참여했습니다.',
    evidenceIds: ['r01', 'r03', 'r10'],
  },
  {
    id: 's02',
    section: 'summary',
    text: '월초에는 쉬는 시간에 친구들의 놀이를 곁에서 지켜보았고, 월말에는 먼저 함께하자고 묻는 장면이 관찰되었습니다.',
    evidenceIds: ['r02', 'r08'],
    needsAll: true,
  },
  {
    id: 's03',
    section: 'summary',
    text: '속상한 순간에는 말이 줄어드는 편이지만, 수업에서 배운 숨 고르기를 사용해 마음을 가라앉혔습니다.',
    evidenceIds: ['r04', 'r09'],
  },
  {
    id: 's04',
    section: 'summary',
    text: '학급에서 맡은 화분 물 주기는 한 달 동안 빠짐없이 했습니다.',
    evidenceIds: ['r11'],
  },

  // 마음 건강
  {
    id: 's05',
    section: 'area-mind',
    text: '감정 출석부와 마음 날씨 일기에 그날의 마음과 그 이유를 자기 말로 적었습니다.',
    evidenceIds: ['r01', 'r10'],
  },
  {
    id: 's06',
    section: 'area-mind',
    text: "담임과의 대화에서 '같이 하자고 말하는 게 떨린다'고 자기 마음을 설명했습니다.",
    evidenceIds: ['r05'],
  },

  // 자기 인식 및 조절
  {
    id: 's07',
    section: 'area-self',
    text: "속상할 때의 몸 느낌을 '목이 꽉 막히고 말이 안 나온다'고 표현했습니다.",
    evidenceIds: ['r03'],
  },
  {
    id: 's08',
    section: 'area-self',
    text: '모둠 활동에서 눈물이 고였을 때 숨 고르기를 세 번 했고, 5분쯤 뒤 활동으로 돌아왔습니다.',
    evidenceIds: ['r04'],
  },
  {
    id: 's09',
    section: 'area-self',
    text: '놀이 중 목소리가 커진 뒤에는 스스로 자리를 옮겨 숨을 고르고 다시 놀이에 들어갔습니다.',
    evidenceIds: ['r09'],
  },

  // 타인과 긍정적 관계
  {
    id: 's10',
    section: 'area-relation',
    text: '10월 6일 쉬는 시간에는 블록 놀이를 하는 친구들 곁에서 지켜보다가 자리로 돌아갔습니다.',
    evidenceIds: ['r02'],
  },
  {
    id: 's11',
    section: 'area-relation',
    text: "짝 놀이에서는 짝이 순서를 틀리자 '괜찮아, 다시 하자'고 말하며 끝까지 함께했습니다.",
    evidenceIds: ['r06'],
  },
  {
    id: 's12',
    section: 'area-relation',
    text: "10월 21일 쉬는 시간에는 친구들에게 '나도 같이 해도 돼?'라고 먼저 물었고, 함께 블록을 쌓았습니다.",
    evidenceIds: ['r08'],
  },
  {
    id: 's13',
    section: 'area-relation',
    text: '친구와 목소리가 커졌던 다음 날에는 먼저 다가가 사과했고, 쉬는 시간에 함께 놀았습니다.',
    evidenceIds: ['r09'],
  },
  {
    id: 's14',
    section: 'area-relation',
    text: "친구들은 장점 쪽지에 '설명을 천천히 잘 해 준다', '늦어도 기다려 준다'고 적었습니다.",
    evidenceIds: ['r07'],
  },

  // 건강한 공동체
  {
    id: 's15',
    section: 'area-community',
    text: '맡은 요일마다 화분에 물을 주었고, 친구가 결석한 날에는 그 몫도 하겠다고 먼저 말했습니다.',
    evidenceIds: ['r11'],
  },
  {
    id: 's16',
    section: 'area-community',
    text: "협동 놀이에서 공이 떨어지자 모둠에 '천천히 하자'고 제안했습니다.",
    evidenceIds: ['r12'],
  },

  // 확인된 강점
  {
    id: 's17',
    section: 'strengths',
    text: '친구를 기다려 주고 천천히 설명해 줍니다. 친구들도 이 점을 알고 있습니다.',
    evidenceIds: ['r06', 'r07'],
  },
  {
    id: 's18',
    section: 'strengths',
    text: '배운 숨 고르기를 필요한 순간에 실제로 사용합니다.',
    evidenceIds: ['r04', 'r09'],
  },
  {
    id: 's19',
    section: 'strengths',
    text: '맡은 일을 꾸준히 합니다.',
    evidenceIds: ['r11'],
  },

  // 시간이 필요한 부분 (어려움)
  {
    id: 's20',
    section: 'difficulties',
    text: '하고 싶은 놀이가 있어도 먼저 말을 꺼내기까지 시간이 걸립니다.',
    evidenceIds: ['r02', 'r05'],
  },
  {
    id: 's21',
    section: 'difficulties',
    text: '의견이 받아들여지지 않아 속상할 때는 말로 표현하기보다 말이 줄어듭니다.',
    evidenceIds: ['r03', 'r04'],
  },

  // 기록으로 확인되는 변화 — 앞뒤 기록이 모두 선택되어야 나타남
  {
    id: 's22',
    section: 'changes',
    text: "쉬는 시간: 10월 6일에는 친구들의 놀이를 지켜보았고, 10월 21일에는 '나도 같이 해도 돼?'라고 먼저 물었습니다.",
    evidenceIds: ['r02', 'r08'],
    needsAll: true,
  },
  {
    id: 's23',
    section: 'changes',
    text: '속상한 순간: 10월 12일에는 교사가 곁에 간 뒤 숨 고르기를 했고, 10월 22일에는 스스로 자리를 옮겨 숨 고르기를 했습니다.',
    evidenceIds: ['r04', 'r09'],
    needsAll: true,
  },

  // 아이가 표현한 관심과 바람 — 아이가 직접 쓰거나 말한 기록이 있을 때만 나타남
  {
    id: 's24',
    section: 'wishes',
    text: "'내가 말할 때 끝까지 들어주면 좋겠다'고 일기에 썼습니다.",
    evidenceIds: ['r10'],
  },
  {
    id: 's25',
    section: 'wishes',
    text: "쉬는 시간에 블록 놀이를 '내일도 하고 싶다'고 썼습니다.",
    evidenceIds: ['r10'],
  },
  {
    id: 's26',
    section: 'wishes',
    text: "친구들에게 '같이 하자'고 말하고 싶은 마음을 담임에게 이야기했습니다.",
    evidenceIds: ['r05'],
  },
];

// ---------- 5. 집에서 해 볼 활동 3가지 ----------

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
    title: '끝까지 들어 주는 5분',
    how: '하루에 한 번, 아이가 말을 꺼내면 하던 일을 멈추고 끝까지 들어 주세요. 다 들은 뒤 "그랬구나" 한마디면 충분합니다.',
    why: "아이가 일기에 '내가 말할 때 끝까지 들어주면 좋겠다'고 썼습니다.",
    evidenceIds: ['r10'],
  },
  {
    id: 'h2',
    title: '몸 느낌 먼저 묻기',
    how: '아이가 속상해 보일 때 이유를 바로 묻기보다 "지금 몸 어디가 답답해?" 하고 물어보세요. 그다음 함께 숨을 천천히 세 번 쉬어 보세요.',
    why: "아이는 속상할 때 '목이 막히고 말이 안 나온다'고 했고, 학교에서 숨 고르기를 사용하고 있습니다.",
    evidenceIds: ['r03', 'r04'],
  },
  {
    id: 'h3',
    title: '"나도 같이 해도 돼?" 놀이',
    how: '가족이 놀이나 집안일을 할 때 아이가 "나도 같이 해도 돼?" 하고 들어오는 역할을 해 보게 하세요. 역할을 바꿔 부모님이 아이에게 물어도 좋습니다.',
    why: '아이가 10월 21일 쉬는 시간에 친구들에게 처음 먼저 물었습니다. 편한 자리에서 한 번 더 해 보면 다음 시도가 쉬워집니다.',
    evidenceIds: ['r08'],
  },
];

// ---------- 6. 담임의 설명 (교사가 화면에서 고쳐 쓰는 기본 문구) ----------

export const TEACHER_NOTE_DEFAULT =
  '하람이는 이번 달에 친구에게 먼저 말을 거는 경험을 했습니다. 가정에서도 아이가 말을 꺼낼 때 끝까지 들어 주시면 학교에서의 시도에 힘이 될 것입니다. 더 알고 싶으신 점은 편하게 물어봐 주세요.';

// ---------- 7. 학부모 화면: 자료 읽는 법 ----------

export const READING_GUIDE = [
  {
    title: '학교에서 관찰된 장면입니다',
    body: '이 리포트는 담임이 수업과 쉬는 시간에 본 모습, 아이가 직접 만든 활동 결과물을 바탕으로 합니다. 집에서의 모습과 다를 수 있습니다.',
  },
  {
    title: '진단이나 평가가 아닙니다',
    body: '아이의 성격이나 상태를 판정하는 자료가 아닙니다. 아이를 이해하고 대화하는 데 참고하는 자료입니다.',
  },
  {
    title: '한 달 동안의 일부 모습입니다',
    body: '기록으로 남은 장면만 담았습니다. 기록되지 않은 날에도 아이는 여러 모습을 보였을 것입니다.',
  },
  {
    title: '그래프의 숫자는 기록 건수입니다',
    body: '숫자가 크다고 잘하고, 작다고 부족한 것이 아닙니다. 이번 달에 그 영역의 활동과 기록이 얼마나 있었는지를 나타냅니다.',
  },
];

// ---------- 8. 학부모 화면: 선생님께 더 여쭤보기 ----------

export const QUESTION_EXAMPLES = [
  '쉬는 시간에 주로 어떤 친구들과 어울리는지 궁금합니다.',
  '속상해할 때 집에서는 어떻게 도와주면 좋을까요?',
  '다음 달에는 어떤 활동을 하나요?',
];

// ---------- 9. 화면에서 쓰는 계산 함수 ----------

/** 선택된 기록(selectedIds)에 따라 초안에 나타낼 문장만 고릅니다. */
export function visibleSentences(selectedIds: string[]): DraftSentence[] {
  const picked = new Set(selectedIds);
  return DRAFT.filter((s) =>
    s.needsAll
      ? s.evidenceIds.every((id) => picked.has(id))
      : s.evidenceIds.some((id) => picked.has(id)),
  );
}

/** 영역별 기록 건수 (학부모 화면의 막대 그래프용). */
export function countByArea(records: SelRecord[]): Record<AreaId, number> {
  const counts: Record<AreaId, number> = { mind: 0, self: 0, relation: 0, community: 0 };
  for (const r of records) counts[r.area] += 1;
  return counts;
}

/** 교사가 아직 공유하지 않았을 때 학부모 화면이 쓰는 기본 리포트. */
export function defaultSharedReport() {
  const sharedRecords = RECORDS.filter((r) => r.shareDefault);
  const ids = sharedRecords.map((r) => r.id);
  return {
    records: sharedRecords,
    sentences: visibleSentences(ids),
    homeActivities: HOME_ACTIVITIES,
    teacherNote: TEACHER_NOTE_DEFAULT,
  };
}

// ---------- 10. 학부모 리포트의 시각 요소용 데이터 ----------
// 글을 줄이고 그림으로 보여 주기 위한 보조 데이터입니다. 점수나 평가가 아니라
// 기록에 있는 내용을 다른 모양으로 보여 주는 용도로만 씁니다.

/** 리포트 맨 위 "이번 달의 한 장면". 교사가 공유 단계에서 다른 기록으로 바꿀 수 있습니다. */
export const HIGHLIGHT_SCENE = {
  recordId: 'r08',
  caption: '이번 달의 한 장면',
};

/** "기록으로 확인되는 변화"를 앞→뒤 두 칸 카드로 보여 주기 위한 짧은 문구.
 *  앞뒤 기록이 모두 학부모에게 공유될 때만 보여 줍니다. */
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
    title: '쉬는 시간',
    before: { recordId: 'r02', label: '친구들의 놀이를 곁에서 지켜봄' },
    after: { recordId: 'r08', label: "'나도 같이 해도 돼?'라고 먼저 물음" },
  },
  {
    id: 'c2',
    sentenceId: 's23',
    title: '속상한 순간',
    before: { recordId: 'r04', label: '선생님이 곁에 온 뒤 숨 고르기' },
    after: { recordId: 'r09', label: '스스로 자리를 옮겨 숨 고르기' },
  },
];

/** 활동 결과물을 간단한 그림으로 보여 주기 위한 정보 (근거 기록 시트에서 사용).
 *  emotionCard: 감정 카드 한 장 / bodyMap: 사람 모양에 색칠한 부위 /
 *  notes: 쪽지 여러 장 / weather: 마음 날씨 / quoteSheet: 소감 한 줄 */
export type ArtifactVisual =
  | { kind: 'emotionCard'; label: string }
  | { kind: 'bodyMap'; parts: string[] }
  | { kind: 'notes'; notes: string[] }
  | { kind: 'weather'; label: string }
  | { kind: 'quoteSheet' };

export const ARTIFACT_VISUALS: Record<string, ArtifactVisual> = {
  r01: { kind: 'emotionCard', label: '심심해요' },
  r03: { kind: 'bodyMap', parts: ['목', '가슴'] },
  r07: { kind: 'notes', notes: ['설명을 천천히 잘 해 줘', '그림을 잘 그려', '내가 늦어도 기다려 줘'] },
  r10: { kind: 'weather', label: '해가 조금 나옴' },
  r12: { kind: 'quoteSheet' },
};

/** 날짜순 기록 (한 달 흐름 띠에서 사용). */
export function recordsByDate(records: SelRecord[]): SelRecord[] {
  return [...records].sort((a, b) => a.date.localeCompare(b.date));
}

/** 아이가 표현한 관심과 바람. 해당 기록이 공유될 때만 보여 줍니다. */
export const WISH_QUOTES = [
  { id: 'w1', recordId: 'r10', text: '내일도 하고 싶다.', note: '쉬는 시간 블록 놀이에 대해' },
  { id: 'w2', recordId: 'r10', text: '내가 말할 때 끝까지 들어주면 좋겠다.', note: '마음 날씨 일기에서' },
];
