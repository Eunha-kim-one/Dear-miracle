import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
)

// 배포용 빌드에서만 서비스 워커 등록
if (
    import.meta.env.PROD &&
    'serviceWorker' in navigator
) {
    navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`, {
            scope: import.meta.env.BASE_URL
        })
        .then(() => {
            console.log('서비스 워커 등록 성공')
        })
        .catch((error) => {
            console.error('서비스 워커 등록 실패:', error)
        })
}