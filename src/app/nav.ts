/**
 * 실제 앱처럼 보이게 하는 메뉴 정의 (11/28 대표: 역할 허브 폐기).
 * 교사: 왼쪽 메뉴(리포트 · 학부모 상담 · 학급·개별 계획). 학부모: 아래 탭(리포트 · 상담 · 실천).
 */
export const TEACHER_MENU = [
  { to: '/new/teacher', label: '리포트', steps: ['기록 고르기', '리포트 초안', '출처 확인·수정', '공유'] },
  { to: '/new/s2/teacher', label: '학부모 상담', steps: ['학생 고르기', '상담 준비', '상담 중 기록', '상담일지'] },
  { to: '/new/s3/teacher', label: '학급·개별 계획', steps: ['목표 정하기', '활동 고르기', '계획 확정'] },
] as const

export const PARENT_TABS = [
  { to: '/new/parent', label: '리포트', key: 'report' },
  { to: '/new/s2/parent', label: '상담', key: 'counsel' },
  { to: '/new/s4/parent', label: '실천', key: 'practice' },
] as const

export type ParentTab = (typeof PARENT_TABS)[number]['key']

/** 일을 마친 화면에서 이어서 할 일 (앱 안의 자연스러운 다음 행동). */
export const NEXT_ACTION: Record<string, { to: string; label: string } | undefined> = {
  '/new/teacher': { to: '/new/s2/teacher', label: '학부모 상담 준비하기' },
  '/new/s2/teacher': { to: '/new/s3/teacher', label: '학급·개별 계획 세우기' },
  '/new/s3/teacher': { to: '/new/teacher', label: '리포트로 가기' },
  '/new/parent': { to: '/new/s2/parent', label: '상담 안내 보기' },
  '/new/s2/parent': { to: '/new/s4/parent', label: '오늘의 실천 보기' },
  '/new/s4/parent': { to: '/new/parent', label: '리포트 보기' },
}
