// 2-4 상담 중 기록: 상담 중 띠 + 상담 기록지(영역마다 학교에서 본 모습 · 집에서의 모습 메모 · 함께 정한 일).
// 녹음은 없습니다. 선생님이 기록지 칸에 메모만 남깁니다.
import type { ReactNode } from 'react'
import type { AreaId } from '../../data/mock.ts'
import { AREA_NAME } from '../../ui/Chip.tsx'
import type { TeacherState } from './state.ts'
import { AREAS, RECORD_SCHOOL } from './v04.ts'
import { AREA_TINT, AreaName, LINK, MemoInput } from './ui.tsx'

type ListField = 'home' | 'agreed'
type TextField = 'parentQ' | 'other' | 'teacherMemo'

type Props = {
  state: TeacherState
  onList: (field: ListField, area: AreaId, list: string[]) => void
  onText: (field: TextField, text: string) => void
}

export function recordCounts(state: TeacherState) {
  const filled = (list: string[]) => list.filter((m) => m.trim()).length
  const memos =
    AREAS.reduce((sum, a) => sum + filled(state.home[a]), 0) +
    [state.parentQ, state.other, state.teacherMemo].filter((t) => t.trim()).length
  const agreed = AREAS.reduce((sum, a) => sum + filled(state.agreed[a]), 0)
  /** 정한 일이 있는 영역 수 (띠의 「정한 일 N」) */
  const agreedAreas = AREAS.filter((a) => filled(state.agreed[a]) > 0).length
  return { memos, agreed, agreedAreas }
}

const COL = 'lg:grid lg:grid-cols-[168px_minmax(0,1fr)_256px_320px] lg:gap-x-4'

export default function RecordStep({ state, onList, onText }: Props) {
  const { memos, agreedAreas } = recordCounts(state)

  return (
    <div className="flex flex-col gap-5">
      {/* 상담 중 띠 */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-[#2F3664] px-5 py-3.5 text-white" role="status">
        <span className="rounded-full bg-[#E5484D] px-2.5 py-[3px] text-[11.5px] leading-4 font-bold">상담 중</span>
        <b className="text-[15px]">{state.info.when} 시작 · 12분 지남 / 20분</b>
        <span aria-hidden className="h-[7px] w-[220px] overflow-hidden rounded-full bg-white/25">
          <span className="block h-full w-[60%] rounded-full bg-white" />
        </span>
        <span className="ml-auto text-[14px] text-white/80">
          메모 {memos} · 영역 4 · 정한 일 {agreedAreas}
        </span>
      </div>

      {/* 상담 기록지 */}
      <section className="overflow-hidden rounded-card border border-line bg-white" aria-label="상담 기록지">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 bg-[#FAF9FC] px-[22px] py-[18px]">
          <h2 className="text-[18px] font-black text-ink">상담 기록지</h2>
          <span className="text-[13.5px] font-medium text-muted">
            하람 · {state.info.when} · {state.info.how.split(' · ')[0]} · {state.info.who}
          </span>
        </div>

        <div className={`hidden border-y border-line bg-soft/60 px-[22px] py-3 ${COL}`}>
          <Head title="영역" />
          <Head title="학교에서 본 모습" sub="10월 기록에서 자동으로 채워져요" />
          <Head title="학부모가 말한 집에서의 모습" sub="상담하며 메모" />
          <Head title="함께 정한 일" sub="상담하며 메모 · 학교 / 가정" />
        </div>

        {AREAS.map((area) => {
          const home = state.home[area]
          const agreedList = state.agreed[area]
          return (
            <div key={area} className={`flex flex-col gap-3 border-b border-line px-[22px] py-3.5 ${COL}`}>
              <div className={`flex h-12 items-center rounded-[12px] px-3 ${AREA_TINT[area]}`}>
                <AreaName area={area} h={28} className="text-[14px]" />
              </div>
              <p className="pt-0 text-[13.5px] leading-[1.55] text-muted lg:pt-0">
                <span className="font-bold text-ink lg:hidden">학교에서 · </span>
                {RECORD_SCHOOL[area]}
              </p>
              <div className="flex flex-col gap-2">
                <span className="text-[13.8px] font-bold text-muted lg:hidden">학부모가 말한 집에서의 모습</span>
                {home.map((memo, i) => (
                  <MemoInput
                    key={i}
                    label={`${AREA_NAME[area]} 집에서의 모습 메모 ${i + 1}`}
                    value={memo}
                    placeholder="들은 말을 적어요"
                    onChange={(text) => onList('home', area, home.map((m, j) => (j === i ? text : m)))}
                  />
                ))}
                <button type="button" onClick={() => onList('home', area, [...home, ''])} className={`w-fit text-[13.8px] ${LINK}`}>
                  + 메모
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-[13.8px] font-bold text-muted lg:hidden">함께 정한 일</span>
                {agreedList.map((item, i) => (
                  <MemoInput
                    key={i}
                    label={`${AREA_NAME[area]} 함께 정한 일 ${i + 1}`}
                    value={item}
                    placeholder="학교 · 또는 가정 · 으로 적어요"
                    onChange={(text) => onList('agreed', area, agreedList.map((m, j) => (j === i ? text : m)))}
                  />
                ))}
                {agreedList.length === 0 ? (
                  <MemoInput
                    dashed
                    label={`${AREA_NAME[area]} 함께 정한 일`}
                    value=""
                    placeholder="정한 일이 있으면 적어요"
                    onChange={(text) => onList('agreed', area, [text])}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onList('agreed', area, [...agreedList, ''])}
                    className={`w-fit text-[13.8px] ${LINK}`}
                  >
                    + 정한 일
                  </button>
                )}
              </div>
            </div>
          )
        })}

        <Row label="학부모가 궁금해한 점">
          <MemoInput label="학부모가 궁금해한 점" value={state.parentQ} onChange={(t) => onText('parentQ', t)} />
        </Row>
        <Row label="그 밖에 나눈 이야기">
          <MemoInput label="그 밖에 나눈 이야기" value={state.other} placeholder="나눈 이야기를 적어요" onChange={(t) => onText('other', t)} />
        </Row>
        <Row label="교사 메모 · 교사만" teacher>
          <MemoInput
            dashed
            label="교사 메모 · 교사만 (공유본에 들어가지 않아요)"
            value={state.teacherMemo}
            placeholder="교사만 보는 메모"
            onChange={(t) => onText('teacherMemo', t)}
            className="border-[#B9A6F7]!"
          />
        </Row>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 bg-lav-t px-[22px] py-3.5">
          <span className="rounded-full bg-[#4B3FB0] px-2.5 py-[3px] text-[11.5px] leading-4 font-bold text-white">✦ 상담을 마치면</span>
          <p className="text-[13.5px] leading-[1.55] font-bold text-ink">
            AI가 10월 사회정서학습 기록과 이 기록지를 모아 상담일지 초안(상담 요약 · 영역별 기록 · 정한 일)을 만들어요. '교사만' 칸은
            공유본에서 빠져요.
          </p>
        </div>
      </section>
    </div>
  )
}

function Head({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <div className="text-[13.8px] leading-5 font-bold text-ink">{title}</div>
      {sub ? <div className="text-[11px] leading-4 text-muted">{sub}</div> : null}
    </div>
  )
}

function Row({ label, teacher = false, children }: { label: string; teacher?: boolean; children: ReactNode }) {
  return (
    <div
      className={`flex flex-col gap-2 border-b border-line px-[22px] py-3.5 lg:grid lg:grid-cols-[168px_minmax(0,1fr)] lg:items-center lg:gap-x-4 ${
        teacher ? 'bg-[#FCFBFF]' : ''
      }`}
    >
      <b className={`text-[13.5px] ${teacher ? 'text-[#3B42B5]' : 'text-ink'}`}>{label}</b>
      {children}
    </div>
  )
}
