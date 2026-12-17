import { auth } from './firebase.js'
import {
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut
} from 'firebase/auth'

// Google 계정을 인증 수단으로 사용
const provider = new GoogleAuthProvider()

// 구글 로그인 팝업을 실행하는 함수
export const loginWithGoogle = async () => {

    // 로그인 결과가 반환될 때까지 기다림
    const result = await signInWithPopup(auth, provider)

    // 인증된 사용자 정보를 반환
    return result.user
}

// 로그인 또는 로그아웃 상태가 변경될 때 알려주는 함수
export const watchAuthState = (callback) => {
    return onAuthStateChanged(auth, callback)
}

// Firebase에서 현재 사용자를 로그아웃
export const logoutFromGoogle = async () => {
    await signOut(auth)
}