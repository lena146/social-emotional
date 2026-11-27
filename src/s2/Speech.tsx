// 말풍선 — ParentReport.tsx의 Speech와 같은 모양 (ParentReport는 고치지 않고 S2용으로 옮김)
export default function Speech({
  text,
  label,
  align = 'left',
  quote = true,
}: {
  text: string
  label?: string
  align?: 'left' | 'right'
  quote?: boolean
}) {
  return (
    <p
      className={`bg-point px-4 py-2 text-base leading-7 text-point-ink ${
        align === 'right' ? 'rounded-[18px] rounded-br-[4px]' : 'rounded-[18px] rounded-bl-[4px]'
      }`}
    >
      {label ? <span className="mr-1 font-semibold">{label}</span> : null}
      {quote ? `“${text}”` : text}
    </p>
  )
}
