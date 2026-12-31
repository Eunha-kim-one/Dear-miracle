import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { firebaseConfig } from './firebaseConfig.js'

// Firebase 앱 초기화
export const app = initializeApp(firebaseConfig)

// Firestore 데이터베이스 사용 준비
export const db = getFirestore(app)

// Firebase 사용자 인증 기능 초기화
export const auth = getAuth(app)