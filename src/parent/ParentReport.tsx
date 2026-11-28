import { useEffect, useRef, useState, type UIEvent } from 'react'
import { Check, ChevronDown, Loader } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { AreaId, SelRecord } from '../data/mock.ts'
import { DRAFT, STUDENT } from '../data/mock.ts'
import {
  ACTIVITY_DETAILS,
  AREA_CARDS,
  CHANGE,
  GLANCE,
  RECORD_MAP,
  REPORT_META,
  REPORT_RECORD_MAP,
  SCOPE,
  SUMMARY,
  TEACHER_WORD,
  type SummaryKey,
} from '../data/parentReport.ts'
import type { ChipId } from '../data/mockChat.ts'
import { countParent } from '../lib/logParent.ts'
import type { SharedReport } from '../lib/storage.ts'
import { ActivitySheet, characterUrl } from '../ui/index.ts'
import { AREA_NAME } from '../ui/Chip.tsx'
import ActivityDetail from './ActivityDetail.tsx'
import ChatPanel from './chat/ChatPanel.tsx'
import type { ChatContext } from './chat/chatStore.ts'
import PhoneOverlay from './PhoneOverlay.tsx'
import RecordSheet from './RecordSheet.tsx'
import { useSwipeScroll } from './useSwipeScroll.ts'

// 다른 화면에서 이 파일의 부품을 찾을 때를 위해 다시 내보냅니다.
export { default as RecordSheet } from './RecordSheet.tsx'

const AREA_BG: Record<AreaId, string> = {
  mind: 'bg-area-mind',
  self: 'bg-area-self',
  relation: 'bg-area-relation',
  community: 'bg-area-community',
}

const MAP_CELL: Record<AreaId, string> = {
  mind: 'bg-area-mind',
  self: 'bg-area-self',
  relation: 'bg-area-relation',
  community: 'bg-area-community',
}

const LINK = 'text-[#4b3fb0]'
const CARD_STEP = 260 // 영역 카드 너비 250 + 간격 10
const GLANCE_STEP = 178 // 한눈에 칸 너비 170 + 간격 8
const CHANGE_TONE = ['bg-[#f1f2f6]', 'bg-line', 'bg-mint']

/** 영역 이름 칩 (Figma: 13.8px 굵게, 진한 면). */
export function AreaPill({ area }: { area: AreaId }) {
  return (
    <span className={`nowrap-label inline-flex h-[25px] items-center rounded-full px-[11px] text-[13.8px] font-bold text-ink ${AREA_BG[area]}`}>
      {AREA_NAME[area]}
    </span>
  )
}

const SUMMARY_CHAT: ChatContext = {
  key: 'summary',
  topic: 'summary',
  label: `${STUDENT.name}이의 10월 요약`,
  text: SUMMARY.headline.split('. ')[0] + '.',
  recordIds: DRAFT.find((sentence) => sentence.id === 's01')!.evidenceIds,
}

type HomeProps = {
  /** 예전 미리보기(교사 공유 화면)와 맞추려고 받지만 쓰지 않습니다. 학부모 리포트는 고정 예시 데이터만 보여 줍니다. */
  report?: SharedReport
  onBack?: () => void
  onActivity?: (recordId: string) => void
  onAsk?: () => void
  onScopeAsk?: () => void
}

/** 1-5 리포트 받기 (Figma 254:1353). 아래에 떠 있는 「AI에게 묻기」. */
export function ParentHomeScreen({ onBack, onActivity, onAsk, onScopeAsk }: HomeProps) {
  const rowRefs = useRef<Partial<Record<SummaryKey, HTMLDivElement | null>>>({})
  const [flash, setFlash] = useState<SummaryKey | null>(null)
  const [page, setPage] = useState(0)
  const [mapOpen, setMapOpen] = useState(false)
  const carouselRef = useSwipeScroll<HTMLDivElement>(CARD_STEP)
  const glanceRef = useSwipeScroll<HTMLDivElement>(GLANCE_STEP)
  const navigate = useNavigate()

  useEffect(() => {
    if (!flash) return
    const timer = window.setTimeout(() => setFlash(null), 1400)
    return () => {
      window.clearTimeout(timer)
    }
  }, [flash])

  function goSummary(key: SummaryKey) {
    countParent('glanceTaps')
    rowRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setFlash(key)
  }

  function onCarousel(event: UIEvent<HTMLDivElement>) {
    const next = Math.round(event.currentTarget.scrollLeft / CARD_STEP)
    setPage(Math.max(0, Math.min(AREA_CARDS.length - 1, next)))
  }

  return (
    <div className="relative h-full bg-white">
      <div className="h-full overflow-y-auto leading-[1.5]">
        <div className="flex items-center justify-between px-[18px] pt-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="리포트 표지로"
            className="flex size-[34px] items-center justify-center rounded-[10px] bg-ink text-[15px] font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ‹
          </button>
          <span className="text-[13.8px] text-muted">
            {STUDENT.name} · {STUDENT.classLabel}
          </span>
        </div>

        <div className="flex flex-col px-4 pt-2.5 pb-[92px]">
          <h1 data-reset-tap className="touch-manipulation text-[28px] leading-[1.2] font-extrabold tracking-[-0.02em] text-ink">
            {STUDENT.name}이의
            <br />
            10월 리포트
          </h1>
          <p className="mt-2.5 text-[13.3px] text-muted">{REPORT_META}</p>

          <section aria-labelledby="sum-title" className="mt-2.5 rounded-[20px] bg-lav-t p-4">
            <h2 id="sum-title" className={`text-[13.3px] font-bold ${LINK}`}>
              한 달 요약
            </h2>
            <p className="mt-2.5 text-[16.5px] leading-[1.5] font-black tracking-[-0.01em] text-ink">{SUMMARY.headline}</p>
            <div className="mt-2.5 rounded-[14px] bg-white px-3.5">
              {SUMMARY.points.map((point, index) => (
                <div
                  key={point.key}
                  ref={(node) => {
                    rowRefs.current[point.key] = node
                  }}
                  className={`-mx-3.5 scroll-my-24 px-3.5 py-[11px] transition-colors duration-500 ${
                    index < SUMMARY.points.length - 1 ? 'border-b border-[#ece9f2]' : ''
                  } ${flash === point.key ? 'bg-butter-t' : ''} ${index === 0 ? 'rounded-t-[14px]' : ''} ${
                    index === SUMMARY.points.length - 1 ? 'rounded-b-[14px]' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <b className="text-[13.3px] font-bold text-ink">{point.label}</b>
                    <span className="text-[11px] text-muted">{point.basis}</span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-ink">{point.text}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-2.5 flex items-baseline justify-between">
            <h2 className="text-[17px] font-bold tracking-[-0.01em] text-ink">이번 달 한눈에</h2>
            <span className="text-[13.3px] text-muted">{GLANCE.length}개 · 옆으로 넘겨요</span>
          </div>
          <div
            ref={glanceRef}
            className="-mx-4 mt-2.5 flex cursor-grab snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 select-none [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="이번 달 한눈에"
          >
            {GLANCE.map((tile) => (
              <button
                key={tile.name}
                type="button"
                onClick={() => {
                  if (tile.to) {
                    countParent('glanceTaps')
                    navigate(tile.to)
                  } else if (tile.target) goSummary(tile.target)
                }}
                className={`relative flex h-[140px] w-[170px] shrink-0 snap-start flex-col justify-end rounded-[16px] border border-line px-2.5 pb-2 text-left ${tile.tone} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
              >
                <img src={characterUrl(tile.character)} alt="" aria-hidden draggable={false} className="absolute top-2 left-1/2 h-[64px] w-auto max-w-[calc(100%-12px)] -translate-x-1/2 object-contain" />
                <span className="text-[11px] leading-[1.6] font-bold text-ink">{tile.label}</span>
                <span className="text-sm leading-[1.3] font-bold text-ink">{tile.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-[18px] flex items-baseline justify-between">
            <h2 className="text-[17px] font-bold tracking-[-0.01em] text-ink">네 영역에서 본 {STUDENT.name}이</h2>
            <span className="text-[13.3px] text-muted">{AREA_CARDS.length}개 · 옆으로 넘겨요</span>
          </div>
          <div
            ref={carouselRef}
            onScroll={onCarousel}
            className="-mx-4 mt-2.5 flex cursor-grab snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pb-1 select-none [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="네 영역 카드"
          >
            {AREA_CARDS.map((card) => (
              <article key={card.area} className="flex w-[250px] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border border-line bg-white">
                <ActivitySheet id={card.sheet} className="rounded-none border-0 border-b border-line" />
                <div className="flex flex-1 flex-col px-3 pt-2.5 pb-3">
                  <div>
                    <AreaPill area={card.area} />
                  </div>
                  <h3 className="mt-1.5 text-[15px] leading-[1.45] font-black text-ink">{card.headline}</h3>
                  <p className="mt-0.5 text-[14.3px] leading-[1.45] text-ink">{card.body}</p>
                  <button
                    type="button"
                    onClick={() => onActivity?.(card.firstRecordId)}
                    className="mt-auto rounded-[10px] bg-lav-t px-2.5 py-[7px] text-left focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className={`block text-[11px] leading-[1.5] font-bold ${LINK}`}>어떤 활동에서 보였나요</span>
                    <span className={`block text-[13.3px] leading-[1.5] font-bold ${LINK}`}>{card.activityLabel} ›</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-2 flex justify-center gap-1.5" aria-hidden>
            {AREA_CARDS.map((card, index) => (
              <span key={card.area} className={`h-1.5 rounded-full transition-all ${index === page ? 'w-[18px] bg-ink' : 'w-1.5 bg-line-strong'}`} />
            ))}
          </div>

          <h2 className="mt-4 text-[17px] font-bold tracking-[-0.01em] text-ink">기록으로 보이는 변화</h2>
          <ol className="mt-2.5 flex items-center gap-1">
            {CHANGE.steps.map((step, index) => (
              <li key={step.label} className="contents">
                {index > 0 ? (
                  <span aria-hidden className="text-sm font-bold text-[#a99ceb]">
                    ›
                  </span>
                ) : null}
                <div className={`min-w-0 flex-1 rounded-[12px] px-2.5 py-[9px] ${CHANGE_TONE[index] ?? 'bg-soft'}`}>
                  <span className="block text-[11px] leading-[1.5] text-muted">{step.date}</span>
                  <b className="nowrap-label block text-[14.3px] leading-[1.45] font-bold text-ink">{step.label}</b>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-[14.3px] leading-[1.5] text-ink">{CHANGE.text}</p>

          <section className="mt-2.5 rounded-[18px] border border-dashed border-[#a99ceb] bg-white px-[17px] py-4">
            <h2 className={`text-[15px] font-bold ${LINK}`}>{TEACHER_WORD.title}</h2>
            <p className="mt-1.5 text-[14.5px] leading-[1.55] text-ink">{TEACHER_WORD.text}</p>
            <p className="mt-1.5 text-[11px] text-muted">{TEACHER_WORD.note}</p>
          </section>

          <section className="mt-2.5 rounded-[18px] bg-[#eef2fb] px-4 py-4">
            <h2 className="text-[15px] font-bold text-[#2f4a86]">{SCOPE.title}</h2>
            <p className="mt-1.5 text-[14.5px] leading-[1.55] text-ink">{SCOPE.text}</p>
            <button
              type="button"
              onClick={onScopeAsk}
              className={`mt-1.5 text-left text-[13.5px] leading-[1.5] font-bold ${LINK} focus-visible:outline-2 focus-visible:outline-accent`}
            >
              {SCOPE.link}
            </button>
          </section>

          <section className="mt-2.5 rounded-[20px] border border-line bg-white px-[17px] py-4">
            <button
              type="button"
              aria-expanded={mapOpen}
              aria-controls="record-map"
              onClick={(event) => {
                if (!mapOpen) {
                  countParent('mapOpens')
                  // 펼친 지도가 아래 탭에 가리지 않도록 펼침 효과(180ms) 뒤에 보이게 합니다.
                  const section = event.currentTarget.closest('section')
                  window.setTimeout(() => {
                    section?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                  }, 220)
                }
                setMapOpen((open) => !open)
              }}
              className="flex w-full items-center justify-between text-left focus-visible:outline-2 focus-visible:outline-accent"
            >
              <h2 className="text-[15px] font-bold text-ink">{RECORD_MAP.title}</h2>
              <span className={`inline-flex shrink-0 items-center gap-0.5 text-[13.8px] leading-none font-bold ${LINK}`}>
                {mapOpen ? '접기' : '펼쳐 보기'}
                <ChevronDown
                  className={`size-4 transition-transform duration-200 ${mapOpen ? 'rotate-180' : ''}`}
                  strokeWidth={2.4}
                  aria-hidden
                />
              </span>
            </button>
            <div id="record-map" className={`reveal ${mapOpen ? 'open' : ''}`} inert={!mapOpen}>
              <div className="reveal-inner">
                <div className="flex flex-col gap-2.5 pt-3">
                  {RECORD_MAP.rows.map((row) => {
                    const days = new Set(row.days)
                    return (
                      <div key={row.area}>
                        <div className="flex items-baseline justify-between">
                          <b className="text-[13.3px] font-bold text-ink">{AREA_NAME[row.area]}</b>
                          <span className="text-[13.3px] text-muted">{row.days.length}일</span>
                        </div>
                        <div className="mt-0.5 flex gap-[1.5px]" role="img" aria-label={`${AREA_NAME[row.area]} 기록이 남은 날 ${row.days.length}일`}>
                          {Array.from({ length: RECORD_MAP.days }, (_, index) => (
                            <span key={index} className={`h-2.5 flex-1 rounded-[2.5px] ${days.has(index + 1) ? MAP_CELL[row.area] : 'bg-[#ece9f2]'}`} />
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  <div className="-mt-1 flex justify-between text-[11px] text-muted" aria-hidden>
                    {RECORD_MAP.axis.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                  <p className="rounded-[12px] bg-[#f7f5ee] px-3 py-2.5 text-[13.8px] leading-[1.55] text-ink">{RECORD_MAP.note}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <button
        type="button"
        onClick={onAsk}
        className="absolute right-4 bottom-[26px] z-[5] flex h-[47px] items-center gap-1.5 rounded-full bg-ink px-[18px] text-[14.5px] font-bold text-white shadow-[0_6px_18px_rgb(43_37_64/0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Loader className="size-[18px]" strokeWidth={2} aria-hidden />
        AI에게 묻기
      </button>
    </div>
  )
}

type ChatState = { context: ChatContext; autoAsk?: ChipId }

/**
 * 학부모 리포트 (과업 #1, v0.4). 고정 예시 데이터만 씁니다(교사 화면의 저장값은 읽지 않음).
 * 1-5 리포트는 늘 깔려 있고, 1-6 활동 자세히와 AI에게 묻기는 그 위에 덮어 스크롤 위치를 지킵니다.
 */
export default function ParentReport({ onBack }: { onBack?: () => void }) {
  const [detail, setDetail] = useState<number | null>(null)
  const [chat, setChat] = useState<ChatState | null>(null)
  const [records, setRecords] = useState<SelRecord[] | null>(null)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(false), 2400)
    return () => {
      window.clearTimeout(timer)
    }
  }, [toast])

  function openChat(state: ChatState) {
    countParent('chatOpens')
    setChat(state)
  }

  function openActivityChat(index: number) {
    const item = ACTIVITY_DETAILS[index]
    const record = REPORT_RECORD_MAP.get(item.recordId)!
    openChat({
      context: { key: `activity-${record.id}`, topic: record.area, label: record.activity, text: item.line, recordIds: [record.id] },
    })
  }

  return (
    <div className="relative h-full bg-white">
      <div className="h-full" inert={detail !== null || chat !== null}>
        <ParentHomeScreen
          onBack={onBack}
          onAsk={() => openChat({ context: SUMMARY_CHAT })}
          onScopeAsk={() => {
            countParent('scopeToChat')
            openChat({ context: SUMMARY_CHAT, autoAsk: 'whom' })
          }}
          onActivity={(recordId) => {
            const index = ACTIVITY_DETAILS.findIndex((item) => item.recordId === recordId)
            if (index < 0) return
            countParent('activityOpens')
            setDetail(index)
          }}
        />
      </div>

      {toast ? (
        <div
          role="status"
          className="step-in absolute inset-x-0 bottom-[86px] z-[6] mx-auto flex w-fit items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[14.3px] font-bold text-white shadow-[0_6px_18px_rgb(43_37_64/0.28)]"
        >
          <Check className="size-4" strokeWidth={2.6} aria-hidden />
          선생님께 남겼어요
        </div>
      ) : null}

      {detail !== null ? (
        <PhoneOverlay layer="z-10">
          <div className="h-full" inert={chat !== null}>
            <ActivityDetail index={detail} onIndex={setDetail} onClose={() => setDetail(null)} onAsk={() => openActivityChat(detail)} />
          </div>
        </PhoneOverlay>
      ) : null}

      {chat ? (
        <PhoneOverlay layer="z-30">
          <ChatPanel
            key={chat.context.key}
            context={chat.context}
            autoAsk={chat.autoAsk}
            covered={records !== null}
            onOpenRecords={(list) => {
              countParent('recordOpens')
              setRecords(list)
            }}
            onClose={() => setChat(null)}
            onSent={() => {
              // 남기고 나면 리포트로 돌아가 알림을 띄웁니다.
              setChat(null)
              setDetail(null)
              setToast(true)
            }}
          />
        </PhoneOverlay>
      ) : null}

      {records ? <RecordSheet records={records} onClose={() => setRecords(null)} /> : null}
    </div>
  )
}
