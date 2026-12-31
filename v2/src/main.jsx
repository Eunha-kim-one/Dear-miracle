import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { firebaseConfig } from './services/firebaseConfig.js'

const root = createRoot(document.getElementById('root'))
const configured = Object.values(firebaseConfig).every(Boolean)
if (configured) {
    import('./App.jsx').then(({ default: App }) => {
        root.render(<StrictMode><App /></StrictMode>)
    }).catch(() => {
        root.render(<p role="alert">앱을 시작할 수 없습니다. 연결 상태를 확인하고 새로고침해 주세요.</p>)
    })
} else {
    root.render(<p role="alert">Firebase 설정이 빠져 있습니다. 빌드 환경을 확인해 주세요.</p>)
}

// 배포용 빌드에서만 서비스 워커 등록
if (
    configured && import.meta.env.PROD &&
    'serviceWorker' in navigator
) {
    navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`, {
            scope: import.meta.env.BASE_URL,
            updateViaCache: 'none'
        })
        .then(() => {
            console.log('서비스 워커 등록 성공')
        })
        .catch((error) => {
            console.error('서비스 워커 등록 실패:', error)
        })
}
