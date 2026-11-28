/**
 * 컴퓨터에서 폰 테두리 안에 띄워 볼 때만 보이는 상단 표시줄(시각·신호·와이파이·배터리).
 * 실제 휴대폰(500px 이하)에서는 기기 자체 표시줄이 있으므로 숨깁니다.
 */
export default function StatusBar() {
  return (
    <div aria-hidden className="flex h-9 shrink-0 items-center justify-between bg-white px-6 text-[14px] font-bold text-ink max-[500px]:hidden">
      <span>9:41</span>
      <svg width="66" height="12" viewBox="0 0 66 12" className="block">
        <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
        <rect x="5" y="6" width="3" height="6" rx="1" fill="currentColor" />
        <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
        <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        <path d="M24 4.2a9 9 0 0 1 12 0M26.2 6.6a6 6 0 0 1 7.6 0M28.4 9a3 3 0 0 1 3.2 0" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="11" r="1" fill="currentColor" />
        <rect x="41.5" y="1" width="21" height="10" rx="3" fill="none" stroke="currentColor" strokeOpacity=".45" />
        <rect x="43.5" y="3" width="15" height="6" rx="1.5" fill="currentColor" />
        <path d="M64 4.5v3a1.6 1.6 0 0 0 0-3z" fill="currentColor" fillOpacity=".45" />
      </svg>
    </div>
  )
}
