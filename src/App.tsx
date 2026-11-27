import { Route, Routes } from 'react-router-dom'
import FacilitatorPage from './pages/FacilitatorPage.tsx'
import ParentPage from './pages/ParentPage.tsx'
import TeacherPage from './pages/TeacherPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FacilitatorPage />} />
      <Route path="/new/teacher" element={<TeacherPage />} />
      <Route path="/new/parent" element={<ParentPage />} />
    </Routes>
  )
}
