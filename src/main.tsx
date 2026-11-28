import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'

// 주소에 ?reset 을 붙여 열면 진행 내용을 지우고 처음부터 시작합니다(검수용).
if (new URLSearchParams(window.location.search).has('reset')) {
  try {
    localStorage.clear()
  } catch {
    // 저장소를 쓸 수 없는 환경은 그대로 둡니다.
  }
  window.history.replaceState(null, '', window.location.pathname)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
