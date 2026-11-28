import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ROLE } from './lib/role.ts'
import DesignSystemPage from './pages/DesignSystemPage.tsx'
import FacilitatorPage from './pages/FacilitatorPage.tsx'
import ParentPage from './pages/ParentPage.tsx'
import S2ParentPage from './pages/S2ParentPage.tsx'
import S2TeacherPage from './pages/S2TeacherPage.tsx'
import S3TeacherPage from './pages/S3TeacherPage.tsx'
import S4ParentPage from './pages/S4ParentPage.tsx'
import TeacherPage from './pages/TeacherPage.tsx'

/** 다른 과업·허브로 넘어가면 화면을 맨 위에서 시작합니다. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route
        path="/"
        element={
          ROLE === 'facilitator' ? <FacilitatorPage /> : <Navigate to={ROLE === 'teacher' ? '/new/teacher' : '/new/parent'} replace />
        }
      />
      <Route path="/facilitator" element={<FacilitatorPage />} />
      <Route path="/ds" element={<DesignSystemPage />} />
      <Route path="/new/teacher" element={<TeacherPage />} />
      <Route path="/new/parent" element={<ParentPage />} />
      <Route path="/new/s2/teacher" element={<S2TeacherPage />} />
      <Route path="/new/s2/parent" element={<S2ParentPage />} />
      <Route path="/new/s3/teacher" element={<S3TeacherPage />} />
      <Route path="/new/s4/parent" element={<S4ParentPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
