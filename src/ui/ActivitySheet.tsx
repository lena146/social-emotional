/**
 * 수업 활동지 그림 (고객 수업 보고서의 활동을 바탕으로 직접 그린 그림).
 * 원본은 spec/design/mockup_v03/sheets.py. 그림을 고칠 때는 원본을 고치고 이 폴더로 다시 내보낸다.
 * 손글씨는 Nanum Pen Script(index.html에서 불러옴).
 */
const FILES = import.meta.glob('../assets/sheets/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<
  string,
  string
>

export const SHEET_LABEL = {
  mood: '마음 용어 만나기',
  body: '몸 따라 마음 따라',
  kite: '날아라 연',
  meal: '마음 밥상',
  clover: '장점 네잎클로버',
  belt: '친구 Belt',
  garden: '함께 가꿔요',
  memo: '교사 관찰 메모',
} as const

export type SheetId = keyof typeof SHEET_LABEL

/** 인라인 SVG로 넣어 손글씨 웹폰트가 그대로 적용되게 한다. */
export function ActivitySheet({ id, className = '', label }: { id: SheetId; className?: string; label?: string }) {
  const svg = FILES[`../assets/sheets/${id}.svg`] ?? ''
  return (
    <div
      role="img"
      aria-label={label ?? `${SHEET_LABEL[id]} 활동지`}
      className={`block aspect-[240/150] overflow-hidden rounded-[10px] border border-line bg-white [&>svg]:h-full [&>svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
