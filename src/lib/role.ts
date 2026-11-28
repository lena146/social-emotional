/** 배포마다 정해지는 역할. 교사용 링크는 'teacher', 학부모용 링크는 'parent', 없으면 진행자용. */
export type Role = 'teacher' | 'parent' | 'facilitator'

const raw = import.meta.env.VITE_ROLE
export const ROLE: Role = raw === 'teacher' || raw === 'parent' ? raw : 'facilitator'

export const SCENARIOS = {
  teacher: [
    { no: '#1', title: '근거가 보이는 정보 전달', desc: '한 달 기록으로 리포트를 준비해 학부모에게 공유합니다.', to: '/new/teacher', codes: 'FF01' },
    { no: '#2', title: '묻고, 같은 자료로 상의하기', desc: '학부모 질문을 보고 상담을 준비하고, 상담 내용을 기록합니다.', to: '/new/s2/teacher', codes: 'FF09' },
    { no: '#3', title: '개별 지원 준비', desc: '상담에서 정한 지원을 지도 여건 안에서 시작할 수 있도록 준비합니다.', to: '/new/s3/teacher', codes: 'FF20' },
  ],
  parent: [
    { no: '#1', title: '근거가 보이는 정보 전달', desc: '도착한 리포트에서 자녀의 모습과 이 자료로 알 수 있는 범위를 확인합니다.', to: '/new/parent', codes: 'FF01 · FF02' },
    { no: '#2', title: '묻고, 같은 자료로 상의하기', desc: '선생님이 보낸 상담 자료에 답하고, 상담 뒤 기록을 확인합니다.', to: '/new/s2/parent', codes: 'FF10 · FF09', pre: { label: '먼저: 리포트를 보며 AI에게 묻기', to: '/new/parent' } },
    { no: '#4', title: '생활 속 실천과 돌아보기', desc: '오늘 해 볼 실천을 고르고, 아이 반응을 남긴 뒤 달력으로 돌아봅니다.', to: '/new/s4/parent', codes: 'FF17' },
  ],
} as const

/** 지금 과업 주소(to) 다음에 올 같은 역할의 과업. 마지막 과업이면 null. */
export function nextScenario(to: string): { no: string; title: string; to: string } | null {
  for (const list of [SCENARIOS.teacher, SCENARIOS.parent] as const) {
    const index = list.findIndex((item) => item.to === to)
    if (index >= 0) return list[index + 1] ?? null
  }
  return null
}
