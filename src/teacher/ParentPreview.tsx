import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { FileText, MessageCircle, Sparkles, Sprout } from 'lucide-react'
import type { AreaId } from '../data/mock.ts'
import { ActivitySheet, Character } from '../ui/index.ts'
import type { SheetId } from '../ui/ActivitySheet.tsx'
import { AREA_NAME } from '../ui/Chip.tsx'
import { AREA_CHIP, AREA_ORDER } from './parts.tsx'

/**
 * 1-4 오른쪽 「학부모 화면 미리보기 · 휴대폰」.
 * 피그마 v0.4 「1-5 리포트 받기」와 같은 화면을 고정 예시 데이터로 그려 줄여 보여 줍니다(교사 화면 안의 미리보기).
 * 학부모 앱의 데이터나 저장값은 읽지도 쓰지도 않습니다. 교사가 고친 「담임 한마디」·「알 수 있는 범위」와 1-4에서 바로 고친 영역 확인·표현·이름 가리기만 이 미리보기에 비춥니다.
 */

const PHONE_W = 390
const FRAME_W = 284
const SCALE = FRAME_W / PHONE_W

const SUMMARY = {
  head: '마음을 꼼꼼히 표현하고 친구를 기다려 줄 줄 알아요. 이제 먼저 다가가기 시작했어요.',
  points: [
    { label: '특징', base: '작품 4건에서', text: '마음을 그림과 낱말로 꼼꼼하게 나타내요.' },
    { label: '돋보인 점', base: '기록 3건에서', text: '짝 놀이에서 친구 차례를 기다려 주고, 화분 물 주기를 한 달 동안 해냈어요.' },
    { label: '기대되는 점', base: '관찰 3건에서', text: '월말에 짝에게 먼저 함께하자고 말하기 시작했어요.' },
  ],
}

const AREA_CARDS: Record<AreaId, { sheet: SheetId; title: string; body: string; seen: string }> = {
  mind: {
    sheet: 'mood',
    title: '자기 마음을 또렷하게 말해요',
    body: "기분을 '좋다·싫다'로 뭉뚱그리지 않고, '서운해요'처럼 딱 맞는 낱말을 골라 표현해요.",
    seen: '마음 용어 만나기 외 2',
  },
  self: {
    sheet: 'body',
    title: '몸의 신호로 마음을 알아채요',
    body: '속상할 때 몸이 어떻게 달라지는지 알아차리고, 숨 고르기로 마음을 가라앉히는 방법을 알고 있어요.',
    seen: '몸 따라 마음 따라 외 1',
  },
  relation: {
    sheet: 'clover',
    title: '친구를 기다려 줄 줄 알아요',
    body: "친구들이 꼽은 하람이의 장점은 '기다려 줘'예요. 월말에는 짝에게 먼저 함께하자고 다가가기 시작했어요.",
    seen: '장점 네잎클로버 외 2',
  },
  community: {
    sheet: 'garden',
    title: '맡은 일을 끝까지 해내요',
    body: '우리 반을 위해 맡은 화분 물 주기를 한 달 내내 잊지 않고 이어 갔어요.',
    seen: '함께 가꿔요 외 1',
  },
}

const JOURNEY = [
  { date: '10/6', label: '지켜보기', cls: 'bg-soft' },
  { date: '10/16', label: '짝에게 말하기', cls: 'bg-[#E8E4EE]' },
  { date: '10/27', label: '먼저 묻기', cls: 'bg-area-relation' },
]

export const PREVIEW_SCOPE_DEFAULT = '10월 교실 수업 기록 10건으로 만들었어요. 쉬는 시간이나 집에서의 모습은 담기지 않았어요.'

/** 미리보기에서 찾아갈 수 있는 부분. */
export type PreviewTarget = 'summary' | 'glance' | 'journey' | 'expr' | 'note' | 'scope' | 'areas' | `area-${AreaId}`

/** 1-4에서 바로 고친 내용이 미리보기에 비치도록 넘겨받는 지금 상태 (교사 화면 안에서만). */
export type PreviewState = {
  /** 아직 담임이 확인하지 않은 영역 */
  openAreas: AreaId[]
  /** 표현 점검 문장의 지금 글 (뺐으면 null) */
  exprText: string | null
  /** 긍정적 관계 카드에 실리는 친구들이 남긴 말 (가렸으면 이름이 「친구」) */
  friendWords: { name: string; text: string }[]
}

type Props = PreviewState & {
  teacherNote: string
  scope: string
  /** 「미리보기에서 보기」: 그 부분으로 스크롤하고 1초 반짝입니다. nonce가 바뀔 때마다 다시. */
  flash: { target: PreviewTarget; nonce: number } | null
}

export default function ParentPreview({ teacherNote, scope, flash, openAreas, exprText, friendWords }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!flash) return
    const box = scrollRef.current
    if (!box) return
    // 좁은 화면에서는 미리보기가 아래에 있어, 먼저 휴대폰이 보이게 합니다.
    const frame = box.getBoundingClientRect()
    if (frame.top < 0 || frame.bottom > window.innerHeight) box.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const area = flash.target.startsWith('area-')
    const el = box.querySelector<HTMLElement>(`[data-preview="${area ? 'areas' : flash.target}"]`)
    const card = area ? box.querySelector<HTMLElement>(`[data-preview="${flash.target}"]`) : null
    if (el) {
      const top = box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 10
      box.scrollTo({ top, behavior: 'smooth' })
    }
    if (card && railRef.current) railRef.current.scrollTo({ left: card.offsetLeft - 16, behavior: 'smooth' })
    const target = card ?? el
    if (!target) return
    target.classList.remove('preview-flash')
    void target.offsetWidth
    target.classList.add('preview-flash')
    const timer = window.setTimeout(() => {
      target.classList.remove('preview-flash')
    }, 1100)
    return () => {
      window.clearTimeout(timer)
    }
  }, [flash])

  return (
    <div>
      <div className="mb-2 text-[13.8px] font-bold text-muted">학부모 화면 미리보기 · 휴대폰</div>
      <div className="w-[300px] overflow-hidden rounded-[34px] border-8 border-ink bg-white">
        <div ref={scrollRef} className="relative h-[624px] overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none]" aria-label="학부모 화면 미리보기">
          <div style={{ width: PHONE_W, zoom: SCALE }} className="relative bg-white text-ink" inert>
            <div className="flex items-center justify-between px-4 pt-3.5">
              <span className="grid size-[34px] place-items-center rounded-[10px] bg-ink text-[15px] font-extrabold text-white">‹</span>
              <span className="text-[13.8px] text-muted">하람 · 2학년 4반</span>
            </div>
            <div className="px-4 pb-6">
              <h1 className="mt-3 text-[28px] leading-[1.3] font-extrabold tracking-[-0.02em]">
                하람이의
                <br />
                10월 리포트
              </h1>
              <p className="mt-2 text-[13.3px] text-muted">
                10월 수업 기록 10건 · {openAreas.length > 0 ? `담임 선생님 확인 전 영역 ${openAreas.length}개` : '담임 선생님 확인 10/30'}
              </p>

              <section data-preview="summary" className="mt-4 rounded-[20px] bg-lav-t px-4 py-4">
                <div className="text-[13.3px] font-bold text-[#4B3BA8]">한 달 요약</div>
                <p className="mt-2 text-[16.5px] leading-[1.5] font-black">{SUMMARY.head}</p>
                <div className="mt-3 rounded-[14px] bg-white px-3.5">
                  {SUMMARY.points.map((point, index) => (
                    <div key={point.label} className={`py-3 ${index > 0 ? 'border-t border-line' : ''}`}>
                      <div className="flex items-baseline justify-between">
                        <b className="text-[13.3px]">{point.label}</b>
                        <span className="text-[11px] text-muted">{point.base}</span>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-[1.6]">{point.text}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section data-preview="glance" className="mt-5 rounded-[16px]">
                <h2 className="text-[17px] font-bold">이번 달 한눈에</h2>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <Tile tone="bg-lav-t" character="str-wait" label="돋보인 점" name="기다려 주기" />
                  <Tile tone="bg-mint-t" character="str-approach" label="기대되는 점" name="먼저 다가가기" />
                </div>
              </section>

              <section data-preview="areas" className="mt-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-[17px] font-bold">네 영역에서 본 하람이</h2>
                  <span className="text-[13.3px] text-muted">4개 · 옆으로 넘겨요</span>
                </div>
                <div ref={railRef} className="relative -mx-4 mt-2.5 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                  {AREA_ORDER.map((area) => {
                    const card = AREA_CARDS[area]
                    return (
                      <article
                        key={area}
                        data-preview={`area-${area}`}
                        className="w-[248px] shrink-0 rounded-[16px] border border-line bg-white p-3"
                      >
                        <ActivitySheet id={card.sheet} />
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className={`inline-flex rounded-full px-3 py-0.5 text-[13.8px] font-bold ${AREA_CHIP[area]}`}>{AREA_NAME[area]}</span>
                          {openAreas.includes(area) ? (
                            <span data-preview-draft={area} className="rounded-full bg-butter px-2 py-0.5 text-[11px] font-bold">AI 초안 · 확인 전</span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 text-[15px] leading-snug font-black">{card.title}</h3>
                        <p className="mt-1 text-[14.3px] leading-[1.55]">{card.body}</p>
                        {area === 'relation' && friendWords.length > 0 ? (
                          <ul data-preview="friend-words" className="mt-2 space-y-0.5 text-[13.3px] leading-[1.5]">
                            {friendWords.map((word, index) => (
                              <li key={index}>
                                <b className="font-bold">{word.name}</b>: “{word.text}”
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="mt-2.5 rounded-[10px] bg-lav-t px-2.5 py-2">
                          <div className="text-[11px] font-bold text-muted">어떤 활동에서 보였나요</div>
                          <div className="text-[13.3px] font-bold text-[#4B3BA8]">{card.seen} ›</div>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <div className="mt-2 flex justify-center gap-1" aria-hidden>
                  <i className="h-1.5 w-4 rounded-full bg-ink" />
                  <i className="size-1.5 rounded-full bg-line-strong" />
                  <i className="size-1.5 rounded-full bg-line-strong" />
                  <i className="size-1.5 rounded-full bg-line-strong" />
                </div>
              </section>

              <section data-preview="journey" className="mt-5 rounded-[16px]">
                <h2 className="text-[17px] font-bold">기록으로 보이는 변화</h2>
                <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5">
                  {JOURNEY.map((step, index) => (
                    <JourneyStep key={step.label} first={index === 0} {...step} />
                  ))}
                </div>
                <p className="mt-2.5 text-[14.3px] leading-[1.6]">
                  친구들 곁에서 지켜보던 하람이가, 월말에는 짝에게 먼저 "같이 해도 돼?"라고 물었어요. 짝과 둘이 있을 때의 장면이에요.
                </p>
                {exprText ? (
                  <p data-preview="expr" className="mt-1.5 text-[14.3px] leading-[1.6]">
                    {exprText}
                  </p>
                ) : null}
              </section>

              {teacherNote.trim() ? (
                <section data-preview="note" className="mt-4 rounded-[18px] border-[1.5px] border-dashed border-line-strong px-4 py-4">
                  <h2 className="text-[15px] font-bold text-[#4B3BA8]">담임 선생님 한마디</h2>
                  <p className="mt-1.5 text-[14.5px] leading-[1.65]">{teacherNote}</p>
                  <p className="mt-2 text-[11px] text-muted">기록이 아니라 선생님의 생각이에요</p>
                </section>
              ) : null}

              <section data-preview="scope" className="mt-3 rounded-[18px] bg-[#EEF2FB] px-4 py-4">
                <h2 className="text-[15px] font-bold text-[#4B3BA8]">이 리포트로 알 수 있는 범위</h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.65]">{scope}</p>
                <p className="mt-2 text-[13.5px] leading-[1.55] font-bold text-[#4B3BA8]">
                  더 확인할 내용은 누구에게 어떻게 물어볼지 「AI에게 묻기」에서 알려 드려요 ›
                </p>
              </section>

              <div className="mt-3 flex items-center justify-between rounded-[18px] border border-line px-4 py-3.5">
                <b className="text-[15px]">10월 기록 지도</b>
                <span className="text-[13.8px] font-bold text-[#4B3BA8]">펼쳐 보기 ⌄</span>
              </div>
              <div className="h-14" />
            </div>

            <div className="-mt-10 flex justify-end px-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[14.5px] font-bold text-white">
                <Sparkles className="size-4" aria-hidden />
                AI에게 묻기
              </span>
            </div>
            <nav className="mt-3 grid grid-cols-3 border-t border-line bg-white pt-2 pb-3 text-center text-[11.5px]">
              <TabItem icon={<FileText className="mx-auto size-5" aria-hidden />} label="리포트" on />
              <TabItem icon={<MessageCircle className="mx-auto size-5" aria-hidden />} label="상담" />
              <TabItem icon={<Sprout className="mx-auto size-5" aria-hidden />} label="실천" />
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}

function Tile({ tone, character, label, name }: { tone: string; character: 'str-wait' | 'str-approach'; label: string; name: string }) {
  return (
    <div className={`rounded-[16px] border border-line px-2.5 pt-2 pb-2.5 ${tone}`}>
      <Character name={character} size="xs" decorative className="mx-auto h-[72px]!" />
      <div className="mt-1.5 text-[11px] font-bold text-muted">{label}</div>
      <div className="text-[14px] font-bold">{name}</div>
    </div>
  )
}

function JourneyStep({ date, label, cls, first }: { date: string; label: string; cls: string; first: boolean }) {
  return (
    <>
      {first ? null : <span className="text-[14px] font-bold text-muted">›</span>}
      <div className={`rounded-[10px] px-2.5 py-2 ${cls}`}>
        <div className="text-[11px] text-muted">{date}</div>
        <div className="text-[14.3px] leading-tight font-bold whitespace-nowrap">{label}</div>
      </div>
    </>
  )
}

function TabItem({ icon, label, on = false }: { icon: ReactNode; label: string; on?: boolean }) {
  return (
    <span className={on ? 'font-bold text-ink' : 'text-muted'}>
      {icon}
      <span className="mt-0.5 block">{label}</span>
    </span>
  )
}
