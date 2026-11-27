import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, ChevronDown, Clock, Ear, House, PersonStanding, Smile, Sprout, Users, Wind } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  AREAS,
  ARTIFACT_VISUALS,
  CHANGE_CARDS,
  HIGHLIGHT_SCENE,
  PERIOD,
  QUESTION_EXAMPLES,
  READING_GUIDE,
  REPORT_SHARED_DATE,
  SECTION_LABELS,
  STUDENT,
  WISH_QUOTES,
  countByArea,
  recordsByDate,
} from '../data/mock.ts'
import type { AreaId, DraftSentence, HomeActivity, SelRecord } from '../data/mock.ts'
import { formatMonthDay, formatRecordDate } from '../lib/date.ts'
import type { SharedReport } from '../lib/storage.ts'
import { AREA_CLASS } from '../teacher/areas.ts'
import ArtifactVisual from './ArtifactVisual.tsx'
import { PhoneHostContext } from './PhoneHost.tsx'

const TOC = [
  { id: 'glance', label: '한눈에' },
  { id: 'scene', label: '한 장면' },
  { id: 'made', label: '만든 것' },
  { id: 'areas', label: '영역별' },
  { id: 'changes', label: '변화' },
  { id: 'wishes', label: '아이의 말' },
  { id: 'home', label: '가정 활동' },
] as const

const HOME_ICON: Record<string, LucideIcon> = {
  h1: Ear,
  h2: PersonStanding,
  h3: Users,
}

const AREA_ICON: Record<AreaId, LucideIcon> = {
  mind: Smile,
  self: Wind,
  relation: Users,
  community: House,
}

type Props = {
  report: SharedReport
}

export default function ParentReport({ report }: Props) {
  const host = useContext(PhoneHostContext)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [panel, setPanel] = useState<'report' | 'guide' | 'ask' | 'sent'>('report')
  const [question, setQuestion] = useState('')
  const [active, setActive] = useState<string>(TOC[0].id)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [openChanges, setOpenChanges] = useState<string[]>([])
  const [openWhy, setOpenWhy] = useState<string[]>([])
  const [homeIndex, setHomeIndex] = useState(0)
  const [sheetRecords, setSheetRecords] = useState<SelRecord[] | null>(null)

  const shared = new Map(report.records.map((record) => [record.id, record]))
  const counts = countByArea(report.records)
  const total = report.records.length
  const busiest = AREAS.reduce(
    (best, area) => (counts[area.id] > counts[best.id] ? area : best),
    AREAS[0],
  )
  const [openAreas, setOpenAreas] = useState<AreaId[]>(() => (counts[busiest.id] > 0 ? [busiest.id] : []))
  const summary = report.sentences.filter((sentence) => sentence.section === 'summary')
  const highlight = shared.get(HIGHLIGHT_SCENE.recordId)
  const dated = recordsByDate(report.records)
  const made = recordsByDate(report.records).filter((record) => ARTIFACT_VISUALS[record.id])
  const wishes = WISH_QUOTES.flatMap((quote) => {
    const record = shared.get(quote.recordId)
    return record ? [{ ...quote, record }] : []
  })
  const periodLabel = sameMonthRange(PERIOD.start, REPORT_SHARED_DATE)
  const highlightSentence = highlight ? sentenceForRecord(report.sentences, highlight.id) : undefined

  useEffect(() => {
    const root = scrollRef.current
    if (!root || panel !== 'report') return
    const nodes = TOC.map((item) => root.querySelector<HTMLElement>(`#${item.id}`)).filter(
      (node): node is HTMLElement => Boolean(node),
    )
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit?.target.id) setActive(hit.target.id)
      },
      { root, rootMargin: '-72px 0px -55% 0px', threshold: [0.15, 0.4] },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [panel, report])

  function jump(id: string) {
    const root = scrollRef.current
    const target = root?.querySelector<HTMLElement>(`#${id}`)
    if (!root || !target) return
    setActive(id)
    root.scrollTo({ top: target.offsetTop - 64, behavior: 'smooth' })
  }

  function openEvidence(ids: string[]) {
    const records = ids.map((id) => shared.get(id)).filter((record): record is SelRecord => Boolean(record))
    if (records.length > 0) setSheetRecords(records)
  }

  function toggleArea(id: AreaId) {
    setOpenAreas((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <div ref={scrollRef} className="@container relative h-full overflow-y-auto bg-paper">
      {panel === 'guide' ? (
        <section className="flex min-h-full flex-col px-5 py-6">
          <h1 className="text-2xl font-bold leading-snug text-ink">자료 읽는 법</h1>
          <div className="mt-5 space-y-3">
            {READING_GUIDE.map((item) => (
              <article key={item.title} className="rounded-[18px] bg-card p-4">
                <h2 className="text-lg font-bold text-ink">{item.title}</h2>
                <p className="mt-2 text-base leading-8 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPanel('report')}
            className="mt-6 rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            리포트로 돌아가기
          </button>
        </section>
      ) : null}

      {panel === 'ask' || panel === 'sent' ? (
        <section className="flex min-h-full flex-col px-5 py-6">
          {panel === 'sent' ? (
            <div className="flex flex-1 flex-col justify-center">
              <h1 className="text-2xl font-bold leading-snug text-ink">전달되었습니다</h1>
              <p className="mt-3 text-base leading-8 text-muted">
                선생님께 질문을 남겼습니다. 이 화면에서는 실제로 보내지 않습니다.
              </p>
              <button
                type="button"
                onClick={() => setPanel('report')}
                className="mt-6 rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
              >
                리포트로 돌아가기
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold leading-snug text-ink">선생님께 더 여쭤보기</h1>
              <p className="mt-2 text-base leading-8 text-muted">예시를 누르면 입력란에 채워집니다.</p>
              <div className="mt-4 space-y-2">
                {QUESTION_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setQuestion(example)}
                    className="w-full rounded-[18px] bg-card px-4 py-3 text-left text-base leading-8 text-ink"
                  >
                    {example}
                  </button>
                ))}
              </div>
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                rows={5}
                placeholder="더 알고 싶은 점을 적어 주세요"
                className="mt-4 w-full resize-y rounded-[18px] border border-line bg-card px-4 py-3 text-base leading-8 text-ink placeholder:text-placeholder"
              />
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPanel('report')}
                  className="rounded-full px-4 py-3 text-base font-semibold text-muted"
                >
                  취소
                </button>
                <button
                  type="button"
                  disabled={question.trim().length === 0}
                  onClick={() => setPanel('sent')}
                  className="flex-1 rounded-full bg-action px-5 py-3 text-base font-bold text-on-action disabled:opacity-50"
                >
                  보내기
                </button>
              </div>
            </>
          )}
        </section>
      ) : null}

      {panel === 'report' ? (
        <div className="space-y-1.5 px-5 py-3 leading-snug">
          <header className="relative rounded-[18px] bg-action px-5 py-4 text-on-action">
            <button
              type="button"
              onClick={() => setPanel('guide')}
              className="absolute top-4 right-4 rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-action"
            >
              자료 읽는 법
            </button>
            <p className="pr-24 text-sm font-semibold">사회정서학습 리포트</p>
            <h1 className="mt-3 text-3xl font-bold leading-snug">
              {STUDENT.name}이의 {PERIOD.label}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-on-action/15 px-3 py-1 text-sm">{STUDENT.classLabel}</span>
              <span className="rounded-full bg-on-action/15 px-3 py-1 text-sm">{periodLabel}</span>
              <span className="rounded-full bg-on-action/15 px-3 py-1 text-sm">{STUDENT.teacher} 작성</span>
            </div>
          </header>

          <nav className="sticky top-0 z-10 -mx-5 bg-paper px-5 py-3" aria-label="리포트 목차">
            <div className="flex gap-2 overflow-x-auto">
              {TOC.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jump(item.id)}
                  className={`nowrap-label rounded-full px-3 py-1.5 text-sm font-semibold ${
                    active === item.id ? 'bg-step text-step-ink' : 'bg-card text-muted'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>

          <Section id="glance" index="01" title="한눈에 보기">
            <div className="grid grid-cols-3 gap-2">
              <Stat value={total} label="함께 보는 기록" />
              <Stat value={report.records.filter((record) => record.type === '활동 결과물').length} label="활동 결과물" />
              <Stat value={report.records.filter((record) => record.type === '관찰 메모').length} label="관찰 메모" />
            </div>
            <div className="mt-4">
              <div className="flex h-5 overflow-hidden rounded-full bg-soft">
                {AREAS.map((area) =>
                  counts[area.id] > 0 ? (
                    <span
                      key={area.id}
                      className={`flex items-center justify-center text-sm font-bold text-ink ${AREA_CLASS[area.id].bar}`}
                      style={{ width: `${(counts[area.id] / Math.max(total, 1)) * 100}%` }}
                    >
                      {counts[area.id]}
                    </span>
                  ) : null,
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {AREAS.map((area) => (
                    <span key={area.id} className="flex items-center gap-2 text-sm leading-5 text-muted">
                    <span className={`h-2.5 w-2.5 rounded-full ${AREA_CLASS[area.id].bar}`} />
                    {area.label} {counts[area.id]}건
                  </span>
                ))}
              </div>
            </div>
            {summary.length > 0 ? (
              <div className="mt-2 space-y-2">
                {summary.slice(0, 2).map((sentence) => (
                  <p key={sentence.id} className="text-base leading-snug">
                    {sentence.text}
                  </p>
                ))}
                {summary.length > 2 || report.teacherNote ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSummaryOpen((open) => !open)}
                      className="text-base font-semibold text-accent"
                    >
                      {summaryOpen ? '접기' : '더 보기'}
                    </button>
                    <div className={`reveal ${summaryOpen ? 'open' : ''}`}>
                      <div className="reveal-inner space-y-2">
                        {summary.slice(2).map((sentence) => (
                          <p key={sentence.id} className="text-base leading-snug">
                            {sentence.text}
                          </p>
                        ))}
                        {report.teacherNote ? (
                          <div>
                            <p className="text-base font-bold">담임의 설명</p>
                            <p className="mt-1 text-base leading-snug">{report.teacherNote}</p>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
            <p className="mt-4 text-base leading-snug text-muted">숫자는 기록 건수이며 점수가 아닙니다.</p>
          </Section>

          <Section id="scene" index="02" title={HIGHLIGHT_SCENE.caption}>
            {highlight ? (
              <div>
                {highlight.childWords ? <Speech large text={highlight.childWords} /> : null}
                <p className="mt-3 text-base leading-snug">{highlightSentence?.text ?? highlight.content}</p>
                <p className="mt-2 text-base text-muted">
                  {formatRecordDate(highlight.date, highlight.weekday)} · {highlight.activity} · {highlight.type}
                </p>
              </div>
            ) : null}
            {dated.length > 0 ? (
              <div className="mt-3">
                <p className="text-base font-bold">{PERIOD.label} 한 달의 흐름</p>
                <div className="mt-1 flex justify-between text-sm text-muted">
                  <span>{formatMonthDay(PERIOD.start)}</span>
                  <span>{formatMonthDay(REPORT_SHARED_DATE)}</span>
                </div>
                <div className="relative mt-5">
                  <span className="absolute top-1/2 right-1 left-1 h-0.5 -translate-y-1/2 bg-line" />
                  <div className="relative flex items-center justify-between">
                    {dated.map((record) => {
                      const featured = record.id === HIGHLIGHT_SCENE.recordId
                      return (
                        <button
                          key={record.id}
                          type="button"
                          aria-label={`${formatRecordDate(record.date, record.weekday)} ${record.activity}`}
                          onClick={() => setSheetRecords(report.records.filter((item) => item.date === record.date))}
                          className={`relative z-10 shrink-0 rounded-full ${AREA_CLASS[record.area].bar} ${
                            featured ? 'h-7 w-7 ring-2 ring-ink' : 'h-[22px] w-[22px]'
                          }`}
                        >
                          {featured ? (
                            <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-ink">
                              한 장면
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {AREAS.map((area) => (
                    <span key={area.id} className="flex items-center gap-2 text-sm text-muted">
                      <span className={`h-2.5 w-2.5 rounded-full ${AREA_CLASS[area.id].bar}`} />
                      {area.label}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted">점을 누르면 그날의 기록이 열립니다</p>
              </div>
            ) : null}
          </Section>

          {made.length > 0 ? (
            <Section id="made" index="03" title="아이가 만든 것들">
              <div className="-mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-1">
                {made.map((record) => (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => setSheetRecords([record])}
                    className="w-[70cqw] shrink-0 snap-start rounded-[18px] bg-soft p-3 text-left"
                  >
                    <div className="flex min-h-[140px] items-center justify-center">
                      <ArtifactVisual record={record} caption={false} large />
                    </div>
                    <p className="mt-3 text-base font-bold">{record.activity}</p>
                    <p className="mt-1 text-sm text-muted">{formatRecordDate(record.date, record.weekday)}</p>
                    {record.childWords ? (
                      <div className="mt-2">
                        <Speech text={record.childWords} compact />
                      </div>
                    ) : null}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-base leading-snug text-muted">아이가 직접 만든 활동 결과물을 옮겨 그린 것입니다.</p>
            </Section>
          ) : (
            <div id="made" />
          )}

          <Section id="areas" index="04" title="영역별로 보기">
            <div className="divide-y divide-line">
              {AREAS.map((area) => {
                const sentences = report.sentences.filter((sentence) => sentence.section === `area-${area.id}`)
                const open = openAreas.includes(area.id)
                const Icon = AREA_ICON[area.id]
                const shownWords = new Set<string>()
                return (
                  <div key={area.id} className="py-2">
                    <button type="button" onClick={() => toggleArea(area.id)} className="flex w-full items-center gap-3 text-left">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${AREA_CLASS[area.id].tag}`}>
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1 text-base font-bold">{area.label}</span>
                      <span className="text-base text-muted">{counts[area.id]}건</span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-muted ${open ? 'rotate-180' : ''}`} aria-hidden />
                    </button>
                    <div className={`reveal ${open ? 'open' : ''}`}>
                      <div className="reveal-inner">
                        <div className="space-y-3 pt-3">
                          {sentences.map((sentence) => {
                            const words = sentence.evidenceIds.flatMap((id) => {
                              const record = shared.get(id)
                              if (!record?.childWords || shownWords.has(record.id)) return []
                              shownWords.add(record.id)
                              return [record.childWords]
                            })
                            return (
                              <div key={sentence.id}>
                                <SentenceLine
                                  sentence={sentence}
                                  onEvidence={() => openEvidence(sentence.evidenceIds)}
                                />
                                {words.map((word) => (
                                  <div key={word} className="mt-2">
                                    <Speech text={word} />
                                  </div>
                                ))}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          <Section id="changes" index="05" title={SECTION_LABELS.changes}>
            <div className="space-y-4">
              {CHANGE_CARDS.map((card) => {
                const before = shared.get(card.before.recordId)
                const after = shared.get(card.after.recordId)
                const sentence = report.sentences.find((item) => item.id === card.sentenceId)
                if (!before || !after || !sentence) return null
                const open = openChanges.includes(card.id)
                return (
                  <article key={card.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenChanges((current) =>
                          current.includes(card.id) ? current.filter((item) => item !== card.id) : [...current, card.id],
                        )
                      }
                      className="grid min-h-24 w-full grid-cols-[1fr_auto_1fr] items-stretch gap-2 text-left"
                    >
                      <span className="flex min-h-24 flex-col justify-center rounded-[18px] bg-soft px-3 py-2">
                        <span className="block text-sm font-bold">{card.title}</span>
                        <span className="mt-1 block text-base font-bold whitespace-nowrap">{formatMonthDay(before.date)}</span>
                        <span className="mt-1 block text-sm leading-5">{card.before.label}</span>
                      </span>
                        <span className="flex h-9 w-9 items-center justify-center self-center rounded-full bg-accent text-on-accent" aria-hidden>
                          <ArrowRight className="h-5 w-5" />
                        </span>
                        <span className="flex min-h-24 flex-col justify-center rounded-[18px] bg-step px-3 py-2 text-step-ink">
                          <span className="block text-base font-bold whitespace-nowrap">{formatMonthDay(after.date)}</span>
                          <span className="mt-1 block text-sm leading-5">{card.after.label}</span>
                        </span>
                    </button>
                    <div className={`reveal ${open ? 'open' : ''}`}>
                      <div className="reveal-inner">
                        <div className="space-y-3 pt-3">
                          <p className="text-base leading-snug">{sentence.text}</p>
                          {[before, after].map((record) => (
                            <div key={record.id} className="rounded-[18px] bg-soft px-3 py-3">
                              <p className="text-base font-semibold">
                                {formatRecordDate(record.date, record.weekday)} · {record.activity}
                              </p>
                              <p className="mt-1 text-base leading-snug">{record.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            <SubList
              icon={Sprout}
              title={SECTION_LABELS.strengths}
              sentences={report.sentences.filter((sentence) => sentence.section === 'strengths')}
              onEvidence={openEvidence}
            />
            <SubList
              icon={Clock}
              title={SECTION_LABELS.difficulties}
              sentences={report.sentences.filter((sentence) => sentence.section === 'difficulties')}
              onEvidence={openEvidence}
            />
          </Section>

          {wishes.length > 0 ? (
            <Section id="wishes" index="06" title={SECTION_LABELS.wishes}>
              <div className="space-y-4">
                {wishes.map((item, index) => (
                  <div key={item.id} className={index % 2 === 0 ? '' : 'flex justify-end'}>
                    <div className="max-w-[88%]">
                      <Speech text={item.text} compact align={index % 2 === 0 ? 'left' : 'right'} />
                      <p className={`mt-1 text-sm text-muted ${index % 2 === 0 ? '' : 'text-right'}`}>
                        {item.note} · {formatRecordDate(item.record.date, item.record.weekday)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          ) : (
            <div id="wishes" />
          )}

          <Section id="home" index="07" title="집에서 해 볼 활동">
            <div
              className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1"
              onScroll={(event) => {
                const scroller = event.currentTarget
                const card = scroller.querySelector<HTMLElement>('[data-home-card]')
                if (!card) return
                const step = card.offsetWidth + 12
                setHomeIndex(Math.min(report.homeActivities.length - 1, Math.round(scroller.scrollLeft / step)))
              }}
            >
              {report.homeActivities.map((item, index) => (
                <HomeCard key={item.id} index={index + 1} item={item} />
              ))}
            </div>
            <div className="mt-3">
              {report.homeActivities[homeIndex] ? (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      const id = report.homeActivities[homeIndex].id
                      setOpenWhy((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
                    }}
                    className="text-base font-semibold text-accent"
                  >
                    {openWhy.includes(report.homeActivities[homeIndex].id)
                      ? '학교에서 본 모습 접기'
                      : '학교에서 본 모습과의 연결'}
                  </button>
                  <div className={`reveal ${openWhy.includes(report.homeActivities[homeIndex].id) ? 'open' : ''}`}>
                    <div className="reveal-inner">
                      <p className="pt-1 text-base leading-snug text-muted">{report.homeActivities[homeIndex].why}</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="mt-3 flex justify-center gap-2" aria-hidden>
              {report.homeActivities.map((item, index) => (
                <span
                  key={item.id}
                  className={`h-2.5 w-2.5 rounded-full ${index === homeIndex ? 'bg-accent' : 'bg-line'}`}
                />
              ))}
            </div>
          </Section>
          <footer className="rounded-[18px] bg-soft px-5 py-3">
            <p className="text-base font-bold">
              {STUDENT.classLabel} {STUDENT.teacher} · {formatMonthDay(REPORT_SHARED_DATE)} 공유
            </p>
            <p className="mt-2 text-base leading-snug text-muted">
              학교에서 관찰된 장면을 바탕으로 하며, 진단이나 평가가 아닙니다.
            </p>
            <button type="button" onClick={() => setPanel('guide')} className="mt-3 text-base font-semibold text-accent">
              자료 읽는 법 보기
            </button>
          </footer>
          <button
            type="button"
            onClick={() => setPanel('ask')}
            className="w-full rounded-full bg-action px-5 py-3 text-base font-bold text-on-action"
          >
            선생님께 더 여쭤보기
          </button>
        </div>
      ) : null}

      {host && sheetRecords && panel === 'report'
        ? createPortal(
            <div className="absolute inset-0 z-20 flex flex-col justify-end bg-ink/40">
              <div className="sheet-up max-h-[75%] overflow-y-auto rounded-t-[18px] bg-card px-5 py-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold">관찰 기록</h2>
                  <button
                    type="button"
                    onClick={() => setSheetRecords(null)}
                    className="rounded-full px-3 py-1 text-base font-semibold text-muted"
                  >
                    닫기
                  </button>
                </div>
                <div className="space-y-3">
                  {sheetRecords.map((record) => (
                    <article key={record.id} className="space-y-2 rounded-[18px] bg-soft p-4">
                      <ArtifactVisual record={record} />
                      <p className="text-base font-semibold">{formatRecordDate(record.date, record.weekday)}</p>
                      <p className="text-base font-semibold text-accent">{record.activity}</p>
                      <p className="text-base leading-8">
                        <span className="font-semibold">상황 </span>
                        {record.context}
                      </p>
                      <p className="text-base leading-8">{record.content}</p>
                      {record.childWords ? (
                        <p className="rounded-[18px] rounded-bl-[4px] bg-point px-3 py-2 text-base leading-8 text-point-ink">
                          아이의 말 “{record.childWords}”
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            </div>,
            host,
          )
        : null}
    </div>
  )
}

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string
  index: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="rounded-[18px] bg-card px-4 py-2">
      <p className="text-sm font-bold text-accent">{index}</p>
      <h2 className="mt-1 text-xl font-bold leading-snug">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[18px] bg-soft px-2 py-3 text-center">
      <p className="text-2xl font-bold text-ink">{value}건</p>
      <p className="mt-1 text-sm leading-5 text-muted">{label}</p>
    </div>
  )
}

function Speech({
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

function EvidencePill({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-card px-2 py-0.5 text-sm font-semibold text-accent"
    >
      기록 {count}
    </button>
  )
}

function SentenceLine({ sentence, onEvidence }: { sentence: DraftSentence; onEvidence: () => void }) {
  return (
    <p className="text-base leading-snug">
      {sentence.text}{' '}
      <button
        type="button"
        onClick={onEvidence}
        className="inline-flex rounded-full bg-soft px-2 py-0.5 align-baseline text-sm font-semibold text-accent"
      >
        기록 {sentence.evidenceIds.length}
      </button>
    </p>
  )
}

function SubList({
  icon: Icon,
  title,
  sentences,
  onEvidence,
}: {
  icon: LucideIcon
  title: string
  sentences: DraftSentence[]
  onEvidence: (ids: string[]) => void
}) {
  if (sentences.length === 0) return null
  return (
    <div className="mt-5">
      <h3 className="text-lg font-bold">{title}</h3>
      <div className="mt-2 space-y-2">
        {sentences.map((sentence) => (
          <article key={sentence.id} className="flex gap-2 rounded-[18px] bg-soft px-3 py-2">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-base leading-snug">{sentence.text}</p>
              <div className="mt-1 flex justify-end">
                <EvidencePill count={sentence.evidenceIds.length} onClick={() => onEvidence(sentence.evidenceIds)} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function HomeCard({ index, item }: { index: number; item: HomeActivity }) {
  const Icon = HOME_ICON[item.id]
  return (
    <article data-home-card className="w-[70cqw] shrink-0 snap-start overflow-hidden rounded-[18px]">
      <div className="flex items-center gap-3 bg-point px-4 py-4 text-point-ink">
        {Icon ? <Icon className="h-10 w-10 shrink-0" aria-hidden /> : null}
        <span className="text-2xl font-bold">{String(index).padStart(2, '0')}</span>
      </div>
      <div className="bg-soft px-4 py-3">
        <h3 className="text-lg font-bold">{item.title}</h3>
        <p className="mt-1 text-base leading-snug">{item.how}</p>
      </div>
    </article>
  )
}

function sentenceForRecord(sentences: DraftSentence[], recordId: string) {
  return sentences.find((sentence) => sentence.evidenceIds.length === 1 && sentence.evidenceIds[0] === recordId)
}

function sameMonthRange(start: string, end: string) {
  const [, startMonth, startDay] = start.split('-')
  const [, endMonth, endDay] = end.split('-')
  if (startMonth === endMonth) return `${Number(startMonth)}월 ${Number(startDay)}일 ~ ${Number(endDay)}일`
  return `${formatMonthDay(start)} ~ ${formatMonthDay(end)}`
}
