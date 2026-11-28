import { useState } from 'react'
import { Button, Card, AreaCard, StrengthCard, Character, CHARACTER_LABEL, Chip, ChipRow, SourceChip } from '../ui/index.ts'
import type { CharacterName } from '../ui/index.ts'
import type { AreaId } from '../data/mock.ts'

/** 개발 확인용: 디자인 시스템 v2 부품 모음 (/ds). 참여자 허브에는 링크하지 않는다. */
const GROUPS: { title: string; prefix: string }[] = [
  { title: '이음 캐릭터 가족', prefix: 'cast-' },
  { title: '감정', prefix: 'emo-' },
  { title: '강점', prefix: 'str-' },
  { title: '4영역', prefix: 'area-' },
  { title: '생활 속 실천 장면', prefix: 'scene-' },
]
const NAMES = Object.keys(CHARACTER_LABEL) as CharacterName[]
const AREAS: AreaId[] = ['mind', 'self', 'relation', 'community']

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-[20px] font-extrabold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function DesignSystemPage() {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  return (
    <main className="mx-auto max-w-[1200px] px-10 py-10">
      <h1 className="text-[28px] font-extrabold">이음 디자인 시스템 v2 · 코드 부품</h1>
      <p className="text-[13px] font-medium text-muted">spec/design/디자인시스템.html 기준 · 개발 확인용 화면</p>

      <Section title="버튼">
        <div className="flex flex-wrap items-center gap-3">
          <Button>리포트 초안 만들기</Button>
          <Button variant="secondary">이전</Button>
          <Button size="sm">적용</Button>
          <Button variant="secondary" size="sm">수정 ›</Button>
          <Button disabled={!text.trim()}>반응 남기기</Button>
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="집에서 본 모습을 적어 주세요"
          className="mt-4 w-full max-w-md rounded-input border border-line bg-soft px-3 py-2.5 text-[15px] placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
        />
      </Section>

      <Section title="칩">
        <div className="flex flex-wrap items-center gap-2">
          {AREAS.map((a) => (
            <Chip key={a} kind="area" area={a} />
          ))}
          <Chip kind="memo" />
          <SourceChip label="모둠 활동" area="self" />
          <SourceChip label="쉬는 시간 관찰" area="relation" onClick={() => setOpen((v) => !v)} pressed={open} />
          <Chip kind="ai" />
          <Chip kind="confirmed" />
          <Chip kind="pick" />
        </div>
        <Card className="mt-4 max-w-xl">
          <ChipRow end={<><Chip kind="confirmed" /></>}>
            <p className="text-[15px]">모둠 활동에서 차례를 기다렸다가 자기 생각을 끝까지 말했어요. 친구 말이 끝날 때까지 기다리는 모습이 세 번 보였어요.</p>
          </ChipRow>
        </Card>
      </Section>

      <Section title="카드">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <AreaCard area="self">영역 카드</AreaCard>
          <Card tone="summary">
            <div className="font-bold">한 달 요약</div>
            <div className="text-[13px] opacity-80">요약 카드: 화면에 하나</div>
          </Card>
          <StrengthCard strength="str-wait" end={<Chip kind="ai" />}>강점 카드</StrengthCard>
          <Card tone="unknown">이 리포트만으로는 알기 어려운 것</Card>
          <Card className="bg-butter-t">선택 강조 카드</Card>
          <Card className="shadow-float">떠 있는 패널(그림자 하나)</Card>
        </div>
      </Section>

      {GROUPS.map((g) => (
        <Section key={g.prefix} title={`캐릭터 · ${g.title}`}>
          <div className="flex flex-wrap gap-4">
            {NAMES.filter((n) => n.startsWith(g.prefix)).map((n) => (
              <figure key={n} className="m-0 flex w-40 flex-col items-center rounded-card bg-card p-4">
                <div className="flex h-[120px] items-end">
                  <Character name={n} size={g.prefix === 'scene-' ? 'md' : 'lg'} decorative />
                </div>
                <figcaption className="mt-2 text-center text-[13px] font-semibold">{CHARACTER_LABEL[n]}</figcaption>
                <code className="text-[11px] text-muted">{n}</code>
              </figure>
            ))}
          </div>
        </Section>
      ))}

      <Section title="캐릭터 크기 40 · 72 · 120 · 160">
        <div className="flex items-end gap-6">
          {(['xs', 'md', 'lg', 'xl'] as const).map((s) => (
            <Character key={s} name="cast-mongi" size={s} />
          ))}
        </div>
      </Section>
    </main>
  )
}
