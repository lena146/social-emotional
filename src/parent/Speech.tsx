/** 아이의 말 말풍선. 다른 화면에서도 가져다 쓸 수 있게 따로 둡니다. */
export default function Speech({
  text,
  large = false,
  compact = false,
  align = 'left',
}: {
  text: string
  large?: boolean
  compact?: boolean
  align?: 'left' | 'right'
}) {
  return (
    <p
      className={`bg-point px-4 text-point-ink ${
        align === 'right' ? 'rounded-[18px] rounded-br-[4px]' : 'rounded-[18px] rounded-bl-[4px]'
      } ${large ? 'py-3 text-2xl font-bold leading-snug' : compact ? 'py-2 text-base leading-snug' : 'py-3 text-lg leading-snug'}`}
    >
      “{text}”
    </p>
  )
}
