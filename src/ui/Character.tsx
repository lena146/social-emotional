/**
 * 이음 캐릭터 가족 (spec/design/chars/svg 원본 복사본, 직접 그린 그림이라 라이선스 표기 필요 없음).
 * 그림을 고치거나 새 포즈가 필요하면 이 폴더가 아니라 디자인 쪽 원본(gen.py)에서 다시 만든다.
 */
const FILES = import.meta.glob('../assets/chars/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>

export const CHARACTER_LABEL = {
  // 가족
  'cast-mongi': '몽이',
  'cast-kongi': '콩이',
  'cast-malang': '말랑',
  'cast-tori': '토리',
  'cast-popo': '포포',
  'cast-nuri': '누리',
  // 감정 (감정 출석부, 아이 반응 남기기)
  'emo-joy': '기뻐요',
  'emo-excited': '설레요',
  'emo-calm': '편안해요',
  'emo-bored': '심심해요',
  'emo-sad': '속상해요',
  'emo-angry': '화나요',
  // 강점 (리포트 「확인된 강점」): 행동 이름으로만 쓴다. 「~하는 친구」 같은 별칭은 성격 유형처럼 읽혀 쓰지 않는다.
  'str-wait': '기다려 주기',
  'str-steady': '꾸준히 해내기',
  'str-approach': '먼저 다가가기',
  'str-speak': '마음 말하기',
  'str-help': '친구 돕기',
  'str-together': '함께하기',
  // 사회정서학습 4영역
  'area-mind': '마음 건강',
  'area-self': '자기 인식·조절',
  'area-rel': '긍정적 관계',
  'area-com': '건강한 공동체',
  // 생활 속 실천 장면
  'scene-bed': '잠들기 전 이야기',
  'scene-meal': '저녁 식사',
  'scene-play': '놀이 시간',
} as const

export type CharacterName = keyof typeof CHARACTER_LABEL

/** 디자인 시스템의 크기 4단계(높이 px): 40 목록·칩 옆, 72 카드 머리, 120 감정 고르기, 160 빈 화면·완료. */
export const CHARACTER_SIZE = { xs: 40, md: 72, lg: 120, xl: 160 } as const
export type CharacterSize = keyof typeof CHARACTER_SIZE

/** 코드 쪽 영역 id → 영역 캐릭터. */
export const AREA_CHARACTER = {
  mind: 'area-mind',
  self: 'area-self',
  relation: 'area-rel',
  community: 'area-com',
} as const satisfies Record<string, CharacterName>

export function characterUrl(name: CharacterName): string {
  const url = FILES[`../assets/chars/${name}.svg`]
  if (!url) throw new Error(`캐릭터 그림 없음: ${name}`)
  return url
}

type Props = {
  name: CharacterName
  size?: CharacterSize
  /**
   * 화면 읽기용 이름. 기본은 캐릭터 이름. 옆에 글자 이름이 이미 보이면 decorative로 숨긴다
   * (디자인 규칙: 캐릭터 옆에는 항상 글자 이름을 붙인다).
   */
  label?: string
  decorative?: boolean
  className?: string
}

/** 비율을 유지한 채 높이만 정한다. 자르기·기울이기·색 바꾸기는 하지 않는다. */
export default function Character({ name, size = 'md', label, decorative = false, className = '' }: Props) {
  const h = CHARACTER_SIZE[size]
  return (
    <img
      src={characterUrl(name)}
      alt={decorative ? '' : (label ?? CHARACTER_LABEL[name])}
      aria-hidden={decorative || undefined}
      draggable={false}
      style={{ height: h, width: 'auto' }}
      className={`block shrink-0 select-none ${className}`}
    />
  )
}
