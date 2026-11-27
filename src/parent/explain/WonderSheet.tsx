import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { recordsByDate } from '../../data/mock.ts'
import type { AreaId, SelRecord } from '../../data/mock.ts'
import { AGAIN_RECORDS, CONTACTS, WONDERS, type WonderId } from '../../data/mockExplain.ts'
import { formatRecordDate } from '../../lib/date.ts'
import { countParent } from '../../lib/logParent.ts'
import Sheet from '../Sheet.tsx'
import Speech from '../Speech.tsx'

const MEMO_KEY = 'sel-parent-home-memo'

function loadMemo(area: AreaId): string {
  try {
    const raw = localStorage.getItem(MEMO_KEY)
    const data = raw ? (JSON.parse(raw) as unknown) : null
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const value = (data as Record<string, unknown>)[area]
      return typeof value === 'string' ? value : ''
    }
  } catch {
    // 깨진 값은 빈 메모로 봅니다.
  }
  return ''
}

function saveMemo(area: AreaId, text: string) {
  try {
    const raw = localStorage.getItem(MEMO_KEY)
    let data: Record<string, string> = {}
    try {
      const parsed = raw ? (JSON.parse(raw) as unknown) : null
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as Record<string, string>
    } catch {
      data = {}
    }
    localStorage.setItem(MEMO_KEY, JSON.stringify({ ...data, [area]: text }))
  } catch {
    // 저장이 막혀도 화면은 계속 씁니다.
  }
}

type Props = {
  area: AreaId
  wonder: WonderId
  shared: Map<string, SelRecord>
  onOpenRecords: (records: SelRecord[]) => void
  onAskAI: () => void
  onAskTeacher: () => void
  onClose: () => void
}

/** FF02 「더 알고 싶은 점」을 고르면 뜨는 시트: 함께 볼 것 → 확인 방법 → 다음 행동. */
export default function WonderSheet({ area, wonder, shared, onOpenRecords, onAskAI, onAskTeacher, onClose }: Props) {
  const info = WONDERS.find((item) => item.id === wonder) ?? WONDERS[0]
  const areaRecords = recordsByDate([...shared.values()].filter((record) => record.area === area))

  let body: ReactNode = null
  if (wonder === 'again') {
    const records = recordsByDate(AGAIN_RECORDS[area].flatMap((id) => (shared.has(id) ? [shared.get(id)!] : [])))
    body = <RecordList records={records} onOpen={onOpenRecords} />
  } else if (wonder === 'home') {
    body = (
      <>
        <RecordList records={areaRecords} onOpen={onOpenRecords} showContext />
        <HomeMemo area={area} />
      </>
    )
  } else if (wonder === 'feeling') {
    const spoken = areaRecords.filter((record) => record.childWords)
    body =
      spoken.length > 0 ? (
        <div className="space-y-3">
          {spoken.map((record) => (
            <button key={record.id} type="button" onClick={() => onOpenRecords([record])} className="block w-full text-left">
              <Speech text={record.childWords!} compact />
              <span className="mt-1 block text-sm text-muted">
                {formatRecordDate(record.date, record.weekday)} · {record.activity}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-base leading-7 text-muted">이 영역에는 아이가 직접 남긴 말이 없습니다.</p>
      )
  } else {
    body = <ContactList />
  }

  return (
    <Sheet
      title={info.label}
      layer="z-20"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onAskAI}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            AI에게 더 묻기
          </button>
          <button type="button" onClick={onAskTeacher} className="w-full rounded-full px-5 py-2 text-base font-semibold text-accent">
            선생님께 물을 질문으로 남기기
          </button>
        </div>
      }
    >
      <p className="text-sm font-semibold text-muted">{info.look}</p>
      <div className="mt-2">{body}</div>
      <div className="mt-5 rounded-[18px] bg-soft px-4 py-3">
        <p className="text-sm font-semibold text-muted">확인 방법</p>
        <p className="mt-1 text-base leading-7 text-ink">{info.how}</p>
      </div>
    </Sheet>
  )
}

function RecordList({
  records,
  onOpen,
  showContext = false,
}: {
  records: SelRecord[]
  onOpen: (records: SelRecord[]) => void
  showContext?: boolean
}) {
  if (records.length === 0) return <p className="text-base leading-7 text-muted">함께 볼 공유 기록이 없습니다.</p>
  return (
    <ul className="divide-y divide-line">
      {records.map((record) => (
        <li key={record.id}>
          <button type="button" onClick={() => onOpen([record])} className="w-full py-2.5 text-left">
            <span className="block text-base font-semibold text-ink">
              {formatRecordDate(record.date, record.weekday)} · {record.activity}
            </span>
            {showContext ? <span className="mt-0.5 block text-sm leading-6 text-muted">{record.context}</span> : null}
            <span className="mt-0.5 block text-sm font-semibold text-accent">기록 보기</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function HomeMemo({ area }: { area: AreaId }) {
  const [text, setText] = useState(() => loadMemo(area))
  const [saved, setSaved] = useState(false)
  return (
    <div className="mt-4">
      <label htmlFor={`memo-${area}`} className="text-sm font-semibold text-muted">
        집에서 본 모습 (이 휴대폰에만 저장)
      </label>
      <textarea
        id={`memo-${area}`}
        value={text}
        rows={3}
        maxLength={300}
        onChange={(event) => {
          setText(event.target.value)
          setSaved(false)
        }}
        placeholder="언제, 어떤 상황이었는지 적어 두세요"
        className="mt-2 w-full resize-none rounded-[12px] border border-line outline-none focus:border-accent bg-card px-3 py-2 text-base leading-7 text-ink placeholder:text-placeholder"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          disabled={text.trim().length === 0 || saved}
          onClick={() => {
            saveMemo(area, text.trim())
            countParent('homeMemos')
            setSaved(true)
          }}
          className="rounded-full border border-line px-4 py-2 text-base font-semibold text-ink disabled:opacity-50"
        >
          메모 저장
        </button>
        {saved ? (
          <p className="text-sm text-muted" role="status">
            저장했습니다. 상담에서 함께 볼 수 있습니다.
          </p>
        ) : null}
      </div>
    </div>
  )
}

function ContactList() {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="space-y-2">
      {CONTACTS.map((contact) => {
        const isOpen = open === contact.id
        return (
          <div key={contact.id} className="rounded-[18px] bg-soft">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => {
                if (!isOpen) countParent('contactOpens')
                setOpen(isOpen ? null : contact.id)
              }}
              className="flex w-full items-center gap-2 px-4 py-3 text-left"
            >
              <span className="min-w-0 flex-1 text-base font-semibold text-ink">{contact.name}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            <div className={`reveal ${isOpen ? 'open' : ''}`} inert={!isOpen}>
              <div className="reveal-inner">
                <dl className="space-y-2 px-4 pb-4">
                  <div>
                    <dt className="text-sm text-muted">물어볼 수 있는 것</dt>
                    <dd className="text-base leading-7 text-ink">{contact.canAsk}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted">연락·신청 방법</dt>
                    <dd className="text-base leading-7 text-ink">{contact.how}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
