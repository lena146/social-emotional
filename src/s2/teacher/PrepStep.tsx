// 2-2 상담 준비 = 상담일지 초안: 상담 정보 · 모아 온 자료 · 이번 상담에서 할 이야기 · 학부모에게 확인할 것 ·
// 지난 상담 · 학부모가 미리 보낸 것(교사 앱 안 고정 예시) · 사회정서학습 종합 · 미리 보낼 것.
import { useState } from 'react'
import type { AreaId } from '../../data/mock.ts'
import { CheckIcon } from '../../teacher/parts.tsx'
import { AREA_NAME } from '../../ui/Chip.tsx'
import type { CounselInfo } from './v04.ts'
import { AREAS, CHECK_AREAS, GATHERED_CHIPS, LAST_COUNSEL, PARENT_SENT, SCHOOL_SUMMARY } from './v04.ts'
import type { TeacherState } from './state.ts'
import { AiBadge, AREA_DOT, AREA_TINT, AreaName, InlineEdit, LINK, MemoInput, PANEL, Tag } from './ui.tsx'

type Props = {
  state: TeacherState
  onInfo: (info: CounselInfo) => void
  onHeadline: (text: string) => void
  onCheck: (id: string, patch: { on?: boolean; text?: string }) => void
  onAddCheck: (area: AreaId) => void
  onSchool: (area: AreaId, text: string) => void
}

const INFO_FIELDS: { key: keyof CounselInfo; label: string }[] = [
  { key: 'when', label: '상담 일시' },
  { key: 'how', label: '방식' },
  { key: 'by', label: '신청' },
  { key: 'who', label: '참석' },
  { key: 'topic', label: '학부모가 미리 요청한 주제' },
]

export default function PrepStep({ state, onInfo, onHeadline, onCheck, onAddCheck, onSchool }: Props) {
  const [editInfo, setEditInfo] = useState(false)
  const [editSchool, setEditSchool] = useState(false)
  const [addArea, setAddArea] = useState<AreaId | null>(null)
  const checked = state.checks.filter((q) => q.on && q.text.trim()).length

  return (
    <div className="flex flex-col gap-5">
      {/* 상담 정보 */}
      <section aria-label="상담 정보" className="flex flex-wrap items-start gap-x-10 gap-y-3 rounded-[16px] border border-line bg-[#FAF9FC] px-5 py-3.5">
        {INFO_FIELDS.map((f) => (
          <div key={f.key} className="min-w-0">
            <div className="text-[11.5px] leading-4 text-muted">{f.label}</div>
            {editInfo && f.key !== 'by' && f.key !== 'topic' ? (
              <input
                aria-label={f.label}
                value={state.info[f.key]}
                onChange={(event) => onInfo({ ...state.info, [f.key]: event.target.value })}
                className="mt-1 w-[170px] rounded-[8px] border border-line-strong bg-white px-2 py-0.5 text-[14px] font-bold text-ink focus:border-ink focus:outline-none"
              />
            ) : (
              <div className="mt-1 text-[14px] leading-5 font-bold text-ink">{state.info[f.key]}</div>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setEditInfo((v) => !v)} className={`ml-auto self-center text-[14.3px] ${LINK}`}>
          {editInfo ? '다 고쳤어요' : '수정'}
        </button>
      </section>

      {/* 모아 온 자료 */}
      <section aria-label="모아 온 자료" className="flex flex-wrap items-center gap-2 rounded-[16px] bg-sky-t px-[18px] py-3">
        <span className="rounded-full bg-[#2F3E7A] px-2.5 py-[3px] text-[13.3px] leading-5 font-bold text-white">모아 온 자료</span>
        {GATHERED_CHIPS.map((chip) => (
          <span
            key={chip.label}
            className={`rounded-full px-2.5 py-[3px] text-[13.3px] leading-5 font-bold ${chip.parent ? 'bg-[#FFF0B3] text-[#B4580F]' : 'bg-white text-ink'}`}
          >
            {chip.label}
          </span>
        ))}
        <span className="ml-auto text-[13.8px] text-[#3B42B5]">하람이를 누를 때 자동으로 모였어요</span>
      </section>

      {/* 이번 상담에서 할 이야기 */}
      <section className="rounded-summary border-[1.5px] border-ink bg-lav-t px-[22px] py-[18px] shadow-pick">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.8px] font-bold text-muted">이번 상담에서 할 이야기</span>
          <AiBadge strong size={13.8}>
            AI 정리 · 고칠 수 있어요
          </AiBadge>
        </div>
        <div className="mt-2">
          <InlineEdit
            label="이번 상담에서 할 이야기"
            value={state.headline}
            onChange={onHeadline}
            className="text-[21px] leading-[1.45] font-black tracking-[-0.01em] text-ink"
          />
        </div>
        <p className="mt-2 text-[13.5px] text-muted">
          상담 20분 · 영역 4개 · 확인할 것 {checked}개 · 함께 정할 것은 상담에서
        </p>
      </section>

      {/* 학부모에게 확인할 것 */}
      <section className={`${PANEL} px-[22px] pt-[18px] pb-5`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="text-[17px] font-bold text-ink">학부모에게 확인할 것</h2>
          <AiBadge>AI 초안 · 고칠 수 있어요</AiBadge>
          <span className="ml-auto text-[13.8px] text-muted">체크한 질문은 학부모에게 미리 보내요 · 집에서의 모습을 여쭤요</span>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {AREAS.map((area) => (
            <div key={area} className={`rounded-[16px] px-4 pt-3.5 pb-4 ${AREA_TINT[area]}`}>
              <div className="flex items-center gap-2">
                <span aria-hidden className={`size-3 rounded-full ${AREA_DOT[area]}`} />
                <b className="text-[15.5px] text-ink">{AREA_NAME[area]}</b>
                <span className="text-[13.8px] text-muted">· 집에서의 모습</span>
                {CHECK_AREAS[area].parentAsk ? <Tag tone="parent" className="ml-auto">학부모 요청</Tag> : null}
              </div>
              <p className="mt-2 text-[13.8px] leading-[1.5] text-muted">학교에서 · {CHECK_AREAS[area].school}</p>
              <ul className="mt-2.5 flex flex-col gap-2.5">
                {state.checks
                  .filter((q) => q.area === area)
                  .map((q) => (
                    <li key={q.id} className="flex items-start gap-3 rounded-[10px] bg-white px-3 py-[9px]">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={q.on}
                        aria-label={`미리 보내기: ${q.text || '새 질문'}`}
                        onClick={() => onCheck(q.id, { on: !q.on })}
                        className={`mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          q.on ? 'border-ink bg-ink text-white' : 'border-[#C9C4D4] bg-white'
                        }`}
                      >
                        {q.on ? <CheckIcon size={11} /> : null}
                      </button>
                      <div className="min-w-0 flex-1">
                        <InlineEdit
                          label="확인할 질문"
                          multiline={false}
                          value={q.text}
                          placeholder="질문을 적어요"
                          onChange={(text) => onCheck(q.id, { text })}
                          className={`text-[14px] leading-[1.5] text-ink ${q.on ? 'font-medium' : ''}`}
                        />
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {addArea === null ? (
            <button type="button" onClick={() => setAddArea('mind')} className={`text-[14.3px] ${LINK}`}>
              + 질문 더하기
            </button>
          ) : (
            <>
              <span className="text-[13.8px] text-muted">어느 영역에 더할까요?</span>
              {AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    onAddCheck(area)
                    setAddArea(null)
                  }}
                  className="rounded-full border border-line-strong bg-white px-3 py-[3px] text-[13.8px] font-bold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {AREA_NAME[area]}
                </button>
              ))}
              <button type="button" onClick={() => setAddArea(null)} className="text-[13.8px] text-muted underline">
                그만두기
              </button>
            </>
          )}
        </div>
      </section>

      {/* 지난 상담 · 학부모가 미리 보낸 것 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${PANEL} px-5 py-[18px]`}>
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-bold text-ink">지난 상담과 이어 보기</h2>
            <Tag tone="continue">9월 상담</Tag>
          </div>
          <p className="mt-2 text-[13.5px] leading-[1.55] text-ink">{LAST_COUNSEL.done}</p>
          <p className="mt-2.5 text-[13.5px] leading-[1.55] font-medium text-[#3B42B5]">{LAST_COUNSEL.check}</p>
        </section>
        <section className="rounded-card border border-[#F2DDA0] bg-[#FFFCF0] px-5 py-[18px]">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-bold text-ink">학부모가 미리 보낸 것</h2>
            <Tag tone="parent">학부모 요청</Tag>
          </div>
          <p className="mt-2 text-[13.5px] leading-[1.55] text-ink">요청 주제 · {PARENT_SENT.topic}</p>
          <p className="mt-2 text-[13.5px] leading-[1.55] text-ink">
            AI에게 묻기에서 남긴 질문 · "{PARENT_SENT.question}" → 상담에서 답할 질문으로 담았어요.
          </p>
        </section>
      </div>

      {/* 사회정서학습 종합 */}
      <section className={`${PANEL} px-[22px] pt-[18px] pb-5`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold text-ink">사회정서학습 종합 · 학교에서 보인 모습</h2>
          <button
            type="button"
            onClick={() => setEditSchool((v) => !v)}
            className="rounded-full border-[1.5px] border-line-strong bg-white px-3.5 py-[5px] text-[14.3px] font-bold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent"
          >
            {editSchool ? '다 고쳤어요' : '수정'}
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS.map((area) => (
            <div key={area} className={`flex flex-col rounded-[16px] px-3.5 pt-3 pb-3.5 ${AREA_TINT[area]}`}>
              <AreaName area={area} h={28} className="text-[13.5px]" />
              {editSchool ? (
                <MemoInput
                  label={`${AREA_NAME[area]} 학교에서 보인 모습`}
                  value={state.schoolSummary[area]}
                  onChange={(text) => onSchool(area, text)}
                  className="mt-2 bg-white"
                />
              ) : (
                <p className="mt-2 text-[13.5px] leading-[1.55] text-ink">{state.schoolSummary[area]}</p>
              )}
              <span className="mt-2 w-fit rounded-full border border-line-strong bg-white px-2.5 py-[1px] text-[13.8px] leading-5 text-muted">
                {SCHOOL_SUMMARY[area].activity}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 미리 보낼 것 */}
      <section
        aria-label="학부모에게 미리 보낼 것"
        className="flex flex-wrap items-center gap-2 rounded-[16px] bg-mint-t px-5 py-3"
      >
        <b className="mr-1 text-[13.5px] text-[#1F5A43]">학부모에게 미리 보낼 것</b>
        {['상담 일시', `학부모에게 확인할 것 ${checked}`, '10월 기록 보기 링크'].map((label) => (
          <span key={label} className="rounded-full bg-white px-2.5 py-[3px] text-[11.5px] leading-4 font-bold text-[#1F5A43]">
            {label}
          </span>
        ))}
        <span className="ml-auto text-[13.8px] text-muted">
          {state.present ? '미리 보냈어요 · 관찰 메모는 보내지 않았어요' : '관찰 메모는 보내지 않아요'}
        </span>
      </section>
    </div>
  )
}
