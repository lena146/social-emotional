// 학부모 화면: P2a 자료에 답하기 · 보낸 뒤 · P2b 상담 기록 목록 · P2b2 상담 자세히(요약/자료별/할 일).
import { COUNSEL_HISTORY, COUNSEL_INFO, COUNSEL_RESULT, SENT_TO_PARENT, materialOf } from '../../data/mockS2.ts'
import { ActivitySheet, AREA_CHARACTER, Character, Chip } from '../../ui/index.ts'
import { FIELD, Label, PickPill } from '../parts.tsx'
import Shell, { PCard } from './Shell.tsx'
import type { ParentState, RecordTab } from './state.ts'

const AREA_T = { mind: 'bg-peach-t', self: 'bg-lav-t', relation: 'bg-mint-t', community: 'bg-butter-t' } as const
const SENT_AREA_T = AREA_T[SENT_TO_PARENT.area]

/** P2a (고민 7-B): 주제 머리에 영역 캐릭터 + 활동지와 문장 + 선생님이 궁금한 점에 답하기. */
export function ItemsScreen({
  state,
  onChange,
  onSend,
  pending = false,
}: {
  state: ParentState
  onChange: (next: Partial<ParentState>) => void
  onSend: () => void
  pending?: boolean
}) {
  const ready = Boolean(state.home.trim() || state.ask.trim())
  return (
    <Shell title="선생님이 보낸 자료" back="/" right="1 / 1" action={{ label: '보내기', onClick: onSend, disabled: !ready, pending: pending ? '보내는 중…' : null }}>
      <PCard look={SENT_AREA_T} className="flex flex-col items-center !py-[18px] text-center">
        <Character name={AREA_CHARACTER[SENT_TO_PARENT.area]} size="md" className="!h-24" decorative />
        <Label className="mt-1.5">{COUNSEL_INFO.counselDateLabel.replace(/\(.\).*/, '')} 상담 전에 봐 주세요</Label>
        <h1 className="text-[19px] leading-7 font-extrabold">{SENT_TO_PARENT.title}</h1>
      </PCard>

      <div className="flex items-baseline justify-between">
        <h2 className="text-[17px] font-extrabold">관련 활동</h2>
        <span className="text-[13px] text-muted">{SENT_TO_PARENT.materials.length}개</span>
      </div>
      {SENT_TO_PARENT.materials.map((sheet) => {
        const m = materialOf(sheet)
        return (
          <PCard key={sheet} className="!p-0 overflow-hidden">
            <ActivitySheet id={sheet} className="rounded-none border-0" />
            <div className="px-3.5 py-3">
              <b className="text-[14.5px]">{m?.name}</b>
              <p className="mt-1 text-[14px] leading-6">{m?.text}</p>
            </div>
          </PCard>
        )
      })}

      <h2 className="text-[17px] font-extrabold">선생님이 궁금한 점</h2>

      <PCard>
        <label className="block">
          <Label>{SENT_TO_PARENT.teacherAsk}</Label>
          <textarea
            rows={2}
            className={`${FIELD} mt-2 resize-none`}
            value={state.home}
            placeholder="집에서 본 모습을 적어 주세요"
            onChange={(event) => onChange({ home: event.target.value })}
          />
        </label>
        <label className="mt-3 block">
          <Label>선생님께 묻고 싶은 점 (선택)</Label>
          <textarea
            rows={2}
            className={`${FIELD} mt-1.5 resize-none`}
            value={state.ask}
            placeholder="친구 관계도 이야기하고 싶어요"
            onChange={(event) => onChange({ ask: event.target.value })}
          />
        </label>
      </PCard>
    </Shell>
  )
}

/** 답을 보낸 뒤 (상담 날까지 시간을 건너뛰는 연구용 화면). */
export function SentScreen({ state, onBack, onNext }: { state: ParentState; onBack: () => void; onNext: () => void }) {
  return (
    <Shell title="선생님께 보냈어요" back={onBack} action={{ label: '상담을 마쳤어요', onClick: onNext }}>
      <div className="flex flex-col items-center pt-4 text-center">
        <Character name="emo-joy" size="lg" decorative />
        <h1 className="mt-3 text-[19px] font-extrabold">선생님께 답을 보냈어요</h1>
        <p className="mt-1 text-[14px] text-muted">{COUNSEL_INFO.counselDateLabel} 상담에서 이 내용을 함께 봐요.</p>
      </div>
      <PCard>
        <div className="font-extrabold">{SENT_TO_PARENT.title}</div>
        {state.home.trim() ? (
          <div className="mt-2">
            <Label>{SENT_TO_PARENT.teacherAsk}</Label>
            <p className="text-[14px] leading-6">{state.home.trim()}</p>
          </div>
        ) : null}
        {state.ask.trim() ? (
          <div className="mt-2">
            <Label>선생님께 묻고 싶은 점</Label>
            <p className="text-[14px] leading-6">{state.ask.trim()}</p>
          </div>
        ) : null}
      </PCard>
    </Shell>
  )
}

/** P2b (고민 9-A): 상담 기록 타임라인 목록. */
export function HistoryScreen({ onBack, onOpen }: { onBack: () => void; onOpen: () => void }) {
  return (
    <Shell title="상담 기록" back={onBack} action={{ label: '11월 상담 자세히', onClick: onOpen }}>
      <h1 className="text-[17px] font-extrabold tracking-[-0.02em]">하람이 상담 기록</h1>
      <ol className="grid grid-cols-[44px_1fr] gap-2.5">
        {COUNSEL_HISTORY.map((item) => {
          const inner = (
            <>
              <div className="flex items-center justify-between gap-2">
                <b>{item.title}</b>
                {item.open ? <span className="text-[13px] text-muted">›</span> : null}
              </div>
              <div className="mt-1 text-[13.5px] leading-5">{item.line}</div>
              {item.areas.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.areas.map((area) => (
                    <Chip key={area} kind="area" area={area} />
                  ))}
                </div>
              ) : null}
            </>
          )
          return (
            <li key={item.id} className="contents">
              <div className="text-center">
                <b className="text-[19px] leading-7">{item.day}</b>
                <div className="text-[13px] text-muted">{item.month}</div>
              </div>
              {item.open ? (
                <button
                  type="button"
                  onClick={onOpen}
                  className="rounded-[16px] border-[1.5px] border-ink bg-card px-3.5 py-3 text-left shadow-pick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {inner}
                </button>
              ) : (
                <div className="rounded-[16px] border border-line bg-card px-3.5 py-3">{inner}</div>
              )}
            </li>
          )
        })}
      </ol>
    </Shell>
  )
}

const TABS: { id: RecordTab; label: string }[] = [
  { id: 'summary', label: '요약' },
  { id: 'material', label: '자료별' },
  { id: 'todo', label: '할 일' },
]

/** P2b2 (고민 9-B): 상담 자세히 — 요약 / 자료별 / 할 일 탭. */
export function RecordScreen({
  state,
  onTab,
  onBack,
  onConfirm,
  pending = false,
}: {
  state: ParentState
  onTab: (tab: RecordTab) => void
  onBack: () => void
  onConfirm: () => void
  pending?: boolean
}) {
  const tab = state.tab
  return (
    <Shell
      title="11월 상담"
      back={onBack}
      right={COUNSEL_RESULT.dateLabel}
      scrollKey={tab}
      action={{ label: '확인했어요', onClick: onConfirm, pending: pending ? '전하는 중…' : null }}
    >
      <div className="flex gap-1.5" role="tablist" aria-label="상담 기록 보기">
        {TABS.map((t) => (
          <span key={t.id} role="tab" aria-selected={tab === t.id}>
            <PickPill size="md" on={tab === t.id} onClick={() => onTab(t.id)}>
              {t.label}
            </PickPill>
          </span>
        ))}
      </div>

      {tab === 'summary' ? (
        <>
          <PCard look={`border-[1.5px] border-ink shadow-pick ${SENT_AREA_T}`} className="flex flex-col items-center !py-[18px] text-center">
            <Character name={AREA_CHARACTER[SENT_TO_PARENT.area]} size="md" className="!h-20" decorative />
            <h1 className="mt-1.5 text-[17px] font-extrabold tracking-[-0.02em]">11월 상담에서 정한 것</h1>
            <p className="mt-1.5 text-[14.5px] leading-6">{COUNSEL_RESULT.decided}</p>
          </PCard>
          <Todo />
          <PCard>
            <Label>함께 본 자료 {SENT_TO_PARENT.materials.length}</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SENT_TO_PARENT.materials.map((sheet) => (
                <ActivitySheet key={sheet} id={sheet} className="w-[110px]" />
              ))}
            </div>
          </PCard>
        </>
      ) : tab === 'material' ? (
        <>
          {SENT_TO_PARENT.materials.map((sheet) => {
            const material = materialOf(sheet)
            return (
              <PCard key={sheet}>
                <ActivitySheet id={sheet} />
                <div className="mt-2.5 font-extrabold">{material?.name}</div>
                <div className="mt-2 grid gap-2">
                  <div className="rounded-input bg-[#FAF9FC] px-3 py-2">
                    <Label>학교에서</Label>
                    <p className="text-[14px] leading-6">{material?.text}</p>
                  </div>
                  <div className={`rounded-input px-3 py-2 ${SENT_AREA_T}`}>
                    <Label>집에서 · 내가 전한 내용</Label>
                    <p className="text-[14px] leading-6">{state.home.trim() || COUNSEL_RESULT.homeFallback}</p>
                  </div>
                </div>
                <Label className="mt-2.5">나눈 내용</Label>
                <p className="text-[14px] leading-6">{COUNSEL_RESULT.byMaterial[sheet]}</p>
              </PCard>
            )
          })}
          <PCard>
            <Label>함께 확인한 것</Label>
            <p className="text-[14px] leading-6">{COUNSEL_RESULT.friends}</p>
          </PCard>
        </>
      ) : (
        <>
          <Todo />
          <PCard>
            <Label>다음 상담 때 다시 볼 것</Label>
            <p className="mt-0.5 text-[14px] leading-6 font-bold">{COUNSEL_RESULT.nextCheck}</p>
          </PCard>
        </>
      )}
    </Shell>
  )
}

function Todo() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-[16px] border border-line bg-card p-3">
        <Label>학교에서</Label>
        <b className="text-[14px] leading-6">{COUNSEL_RESULT.school}</b>
      </div>
      <div className={`rounded-[16px] p-3 ${SENT_AREA_T}`}>
        <Label>집에서</Label>
        <b className="text-[14px] leading-6">{COUNSEL_RESULT.home}</b>
      </div>
    </div>
  )
}
