import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

// 개발 환경의 설정 파일에서 Firebase 설정값 가져오기
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
}

// Firebase 앱 초기화
export const app = initializeApp(firebaseConfig)

// Firestore 데이터베이스 사용 준비
export const db = getFirestore(app)

// Firebase 사용자 인증 기능을 사용할 수 있도록 초기화
export const auth = getAuth(app)