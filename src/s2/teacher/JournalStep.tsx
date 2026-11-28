// 2-5 상담일지: 상담 정보 · AI 상담 요약 · 영역별 기록 · 교사 메모(교사만) · 다음 상담 때 볼 것 · 상담 뒤 덧붙인 기록 · 공유본 구성.
// 「AI 정리 · 고칠 수 있어요」 칸은 그 자리에서 고칩니다. 교사 메모는 공유본에서 빠집니다.
import { useState } from 'react'
import type { AreaId } from '../../data/mock.ts'
import { AREA_NAME } from '../../ui/Chip.tsx'
import { recordCounts } from './RecordStep.tsx'
import type { TeacherState } from './state.ts'
import { AFTER_VIA, AREAS, NO_ACTION, SHARE_PARTS, type AfterNote, type JournalRow } from './v04.ts'
import { AiBadge, AREA_TINT, AreaName, AreaTag, InlineEdit, MemoInput, PANEL, Tag } from './ui.tsx'

type Props = {
  state: TeacherState
  onSummary: (text: string) => void
  onRow: (area: AreaId, row: JournalRow) => void
  onTeacherMemos: (list: string[]) => void
  onNext: (text: string) => void
  onAfter: (note: AfterNote) => void
}

const AREA_LINE: Record<AreaId, string> = {
  mind: 'border-area-mind',
  self: 'border-area-self',
  relation: 'border-area-relation',
  community: 'border-area-community',
}

export default function JournalStep({ state, onSummary, onRow, onTeacherMemos, onNext, onAfter }: Props) {
  const { info } = state
  const notesShown = recordCounts(state).memos

  return (
    <div className="flex flex-col gap-5">
      {/* 상담일지 머리 */}
      <section className={`${PANEL} px-[22px] pt-4 pb-[18px]`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-[17px] font-black text-ink">상담일지</h2>
          <span className="text-[13.8px] text-muted">학생 고르기 · 상담 준비 · 상담 기록지에서 채워졌어요</span>
          <span className="ml-auto flex gap-1.5">
            <Tag tone="shared" className="text-[13.3px]!">학부모와 공유</Tag>
            <Tag tone="teacher" className="text-[13.3px]!">교사만</Tag>
          </span>
        </div>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="상담 일시" value={`${info.when} · 20분`} />
          <Info label="방식" value={info.how.split(' · ').slice(0, 2).join(' · ')} />
          <Info label="신청" value={info.by} />
          <Info label="참석" value={info.who} />
        </dl>
        <dl className="mt-3 grid gap-x-6 gap-y-3 border-t border-line pt-3 lg:grid-cols-2">
          <Info label="상담 주제" value={`10월 사회정서학습 · 학교와 집에서의 모습 맞춰 보기 · (학부모 요청) ${info.topic}`} />
          <Info label="함께 본 자료" value={`10월 사회정서학습 기록 · 상담 기록지 메모 ${notesShown}`} />
        </dl>
      </section>

      {/* 상담 요약 */}
      <section className="rounded-summary border-[1.5px] border-ink bg-lav-t px-[18px] py-4 shadow-pick">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.8px] font-bold text-muted">상담 요약 · 사회정서학습으로 본 하람이</span>
          <AiBadge strong size={13.8}>
            AI 초안
          </AiBadge>
        </div>
        <div className="mt-2">
          <InlineEdit
            label="상담 요약"
            value={state.summary}
            onChange={onSummary}
            className="text-[17px] leading-[1.55] font-black text-ink"
          />
        </div>
        <p className="mt-1.5 text-[13.3px] text-muted">근거 · 10월 기록 10건 + 상담 기록지 메모 {notesShown}개</p>
      </section>

      {/* 영역별 기록 */}
      <section className={`${PANEL} px-[22px] pt-[18px] pb-5`}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-bold text-ink">사회정서학습 영역별 기록</h2>
          <AiBadge>AI 정리 · 고칠 수 있어요</AiBadge>
        </div>
        <div className="mt-4 hidden grid-cols-[204px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-4 rounded-[12px] bg-soft/70 px-4 py-2.5 text-[13.5px] font-bold text-ink lg:grid">
          <span>영역</span>
          <span>학교에서 본 모습</span>
          <span>집에서의 모습 · 상담</span>
          <span>함께 정한 일</span>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {AREAS.map((area) => (
            <AreaRow key={area} area={area} row={state.rows[area]} onRow={(row) => onRow(area, row)} />
          ))}
        </div>
      </section>

      {/* 교사 메모 */}
      <section aria-label="교사 메모 · 교사만" className="rounded-card border-[1.5px] border-dashed border-[#B9A6F7] bg-[#FCFBFF] px-[22px] py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-bold text-ink">교사 메모</h2>
          <Tag tone="teacher" className="text-[13.3px]!">교사만 · 공유본에 들어가지 않아요</Tag>
        </div>
        <ul className="mt-2 flex flex-col gap-0.5">
          {state.teacherMemos.map((memo, i) => (
            <li key={i} className="flex gap-1.5 text-[13.5px] leading-[1.55] text-ink">
              <span aria-hidden>·</span>
              <div className="min-w-0 flex-1">
                <InlineEdit
                  label={`교사 메모 ${i + 1}`}
                  value={memo}
                  onChange={(text) => onTeacherMemos(state.teacherMemos.map((m, j) => (j === i ? text : m)))}
                  className="text-[13.5px] leading-[1.55]"
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 다음 상담 때 다시 볼 것 */}
      <section className={`${PANEL} px-[18px] pt-4 pb-[18px]`}>
        <h2 className="text-[17px] font-bold text-ink">다음 상담 때 다시 볼 것</h2>
        <MemoInput label="다음 상담 때 다시 볼 것" value={state.next} onChange={onNext} className="mt-2.5 text-[14px]!" />
      </section>

      <AfterNotes notes={state.after} onAdd={onAfter} />

      {/* 공유본 구성 */}
      <section aria-label="학부모에게 보내는 공유본" className="flex flex-wrap items-center gap-2 rounded-[16px] bg-mint-t px-5 py-3.5">
        <b className="mr-1 text-[13.5px] text-[#1F5A43]">학부모에게 보내는 공유본</b>
        {SHARE_PARTS.map((label) => (
          <span key={label} className="rounded-full bg-white px-2.5 py-[3px] text-[13.3px] leading-5 font-bold text-[#1F5A43]">
            {label}
          </span>
        ))}
        <span className="ml-auto text-[13.8px] text-muted">교사 메모는 빠져요</span>
      </section>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11.5px] leading-4 text-muted">{label}</dt>
      <dd className="mt-1 text-[14px] leading-5 font-bold text-ink">{value}</dd>
    </div>
  )
}

function AreaRow({ area, row, onRow }: { area: AreaId; row: JournalRow; onRow: (row: JournalRow) => void }) {
  const name = AREA_NAME[area]
  return (
    <div className={`overflow-hidden rounded-[14px] border lg:grid lg:grid-cols-[204px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-4 ${AREA_LINE[area]}`}>
      <div className={`px-4 py-3.5 ${AREA_TINT[area]}`}>
        <AreaName area={area} h={28} className="text-[15px]" />
        <div className="mt-1.5">
          <InlineEdit
            label={`${name} 한 줄`}
            multiline={false}
            value={row.title}
            onChange={(title) => onRow({ ...row, title })}
            className="text-[14px] leading-[1.5] font-bold text-ink"
          />
        </div>
      </div>
      <div className="px-4 py-3 lg:px-0 lg:py-3.5">
        <span className="text-[13.8px] font-bold text-muted lg:hidden">학교에서 본 모습</span>
        <InlineEdit
          label={`${name} 학교에서 본 모습`}
          value={row.school}
          onChange={(school) => onRow({ ...row, school })}
          className="text-[13.5px] leading-[1.55] text-ink"
        />
      </div>
      <div className="px-4 pb-3 lg:px-0 lg:py-3.5">
        <span className="text-[13.8px] font-bold text-muted lg:hidden">집에서의 모습 · 상담</span>
        <InlineEdit
          label={`${name} 집에서의 모습`}
          value={row.home}
          onChange={(home) => onRow({ ...row, home })}
          className="text-[13.5px] leading-[1.55] text-ink"
        />
      </div>
      <div className="flex flex-col gap-1.5 px-4 pb-3.5 lg:py-3.5 lg:pr-4 lg:pl-0">
        {row.actions.length === 0 ? (
          <div className="rounded-[8px] bg-soft px-2.5 py-1.5 text-[14.3px] leading-[1.5] font-medium text-muted">{NO_ACTION}</div>
        ) : (
          row.actions.map((action, i) => (
            <div key={i} className="rounded-[8px] bg-mint-t px-2.5 py-1.5">
              <InlineEdit
                label={`${name} 함께 정한 일 ${i + 1}`}
                multiline={false}
                value={action}
                onChange={(text) => onRow({ ...row, actions: row.actions.map((a, j) => (j === i ? text : a)) })}
                className="text-[14.3px] leading-[1.5] font-medium text-ink"
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function AfterNotes({ notes, onAdd }: { notes: AfterNote[]; onAdd: (note: AfterNote) => void }) {
  const [open, setOpen] = useState(false)
  const [via, setVia] = useState<string>(AFTER_VIA[0])
  const [area, setArea] = useState<AreaId>('mind')
  const [text, setText] = useState('')

  function add() {
    if (!text.trim()) return
    onAdd({ id: `n-${Date.now()}`, date: '11/2', via, text: text.trim(), area, by: 'teacher' })
    setText('')
    setOpen(false)
  }

  return (
    <section className={`${PANEL} px-[18px] pt-4 pb-[18px]`}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <h2 className="text-[17px] font-bold text-ink">상담 뒤 덧붙인 기록</h2>
        <span className="grid size-6 place-items-center rounded-full bg-soft text-[11.5px] font-bold text-ink">{notes.length}</span>
        <span className="text-[13.8px] text-muted">알림장 · 전화 · 짧은 만남에서 나눈 이야기가 이 일지에 이어져요</span>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto rounded-full border-[1.5px] border-line-strong bg-white px-3.5 py-[5px] text-[14.3px] font-bold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent"
        >
          + 기록 더하기
        </button>
      </div>
      {open ? (
        <div className="step-in mt-3 flex flex-col gap-2.5 rounded-[12px] border border-line bg-[#FAF9FC] p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13.8px] font-bold text-muted">어디서</span>
            {AFTER_VIA.map((v) => (
              <Pill key={v} on={via === v} onClick={() => setVia(v)}>
                {v}
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13.8px] font-bold text-muted">영역</span>
            {AREAS.map((a) => (
              <Pill key={a} on={area === a} onClick={() => setArea(a)}>
                {AREA_NAME[a]}
              </Pill>
            ))}
          </div>
          <MemoInput label="덧붙일 기록" value={text} placeholder="나눈 이야기를 적어요" onChange={setText} className="bg-white" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-3 text-[14.3px] font-semibold text-muted hover:text-ink">
              그만두기
            </button>
            <button
              type="button"
              disabled={!text.trim()}
              onClick={add}
              className="rounded-full bg-action px-4 py-[6px] text-[14.3px] font-bold text-on-action disabled:opacity-45"
            >
              일지에 더하기
            </button>
          </div>
        </div>
      ) : null}
      <ul className="mt-3 flex flex-col gap-2">
        {notes.map((note) => (
          <li key={note.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[12px] bg-[#FAF9FC] px-3.5 py-2.5">
            <b className="text-[14.3px] text-ink">{note.date}</b>
            <span className="rounded-full bg-white px-2 py-[2px] text-[11.5px] leading-4 font-bold text-ink">{note.via}</span>
            <span className="order-last w-full text-[13.5px] leading-[1.55] text-ink sm:order-none sm:w-auto sm:min-w-0 sm:flex-1">{note.text}</span>
            <span className="flex gap-1.5">
              <AreaTag area={note.area} />
              <Tag tone={note.by === 'parent' ? 'parentWrote' : 'teacherWrote'}>{note.by === 'parent' ? '학부모가 남김' : '교사가 남김'}</Tag>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-[13.8px] font-medium text-[#3B42B5]">
        다음 상담(11월 말)에서는 이 일지를 이어서 열어 「다음 상담 때 다시 볼 것」부터 확인해요.
      </p>
    </section>
  )
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-3 py-[3px] text-[13.8px] font-bold focus-visible:outline-2 focus-visible:outline-accent ${
        on ? 'bg-ink text-white' : 'border border-line-strong bg-white text-ink hover:bg-soft'
      }`}
    >
      {children}
    </button>
  )
}
