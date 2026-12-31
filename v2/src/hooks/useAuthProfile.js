import { useState, useEffect } from 'react'
import { auth } from '../services/firebase.js'

import {
    loginWithGoogle,
    logoutFromGoogle,
    watchAuthState
} from '../services/auth.js'

import {
    getUserProfile,
    saveUserProfile
} from '../services/users.js'

// 인증 및 사용자 프로필 관리를 담당하는 커스텀 훅
export const useAuthProfile = () => {

    // 인증 관련 State
    const [authUser, setAuthUser] = useState(null)
    const [authReady, setAuthReady] = useState(false)

    // 프로필 관련 State
    const [profile, setProfile] = useState(null)
    const [profileReady, setProfileReady] = useState(false)
    const [profileError, setProfileError] = useState('')

    // 닉네임 입력 관련 State
    const [nickname, setNickname] = useState('')
    const [nicknameError, setNicknameError] = useState('')

    // 로그인 상태 감시
    useEffect(() => {

        const unsubscribe = watchAuthState((user) => {

            setProfile(null)
            setProfileReady(false)
            setProfileError('')
            setNickname('')
            setNicknameError('')

            setAuthUser(user)
            setAuthReady(true)
        })

        return unsubscribe

    }, [])

    // 로그인한 사용자의 프로필 조회
    useEffect(() => {

        if (!authUser) return

        let cancelled = false

        const loadProfile = async () => {
            try {
                const data = await getUserProfile(authUser.uid)

                if (!cancelled) {
                    setProfile(data)
                }
            } catch {
                if (!cancelled) {
                    setProfileError('사용자 정보 조회에 실패했습니다.')
                }
            } finally {
                if (!cancelled) {
                    setProfileReady(true)
                }
            }
        }

        loadProfile()

        return () => {
            cancelled = true
        }

    }, [authUser])

    // 로그인
    const handleLogin = async () => {
        try {
            await loginWithGoogle()
        } catch (error) {
            console.error('로그인 실패:', error.code)
        }
    }

    // 로그아웃
    const handleLogout = async () => {
        try {
            await logoutFromGoogle()
        } catch (error) {
            console.error('로그아웃 실패:', error.code)
        }
    }

    // 닉네임 등록
    const handleSaveNickname = async (value) => {

        if (!authUser) return

        const cleanNickname = value.trim()

        if (!cleanNickname || cleanNickname.length > 30) {
            setNicknameError('닉네임을 1~30자로 입력하세요.')
            return
        }

        const uid = authUser.uid

        try {
            await saveUserProfile(uid, cleanNickname)

            if (auth.currentUser?.uid === uid) {
                setProfile({ nickname: cleanNickname })
                setNicknameError('')
                return true
            }

        } catch (error) {

            if (auth.currentUser?.uid === uid) {
                setNicknameError('닉네임 등록에 실패했습니다.')
                console.error(error.code)
            }
        }
    }

    // App.jsx에서 사용할 정보와 함수 반환
    return {
        authUser,
        authReady,
        profile,
        profileReady,
        profileError,
        nickname,
        setNickname,
        nicknameError,
        handleLogin,
        handleLogout,
        handleSaveNickname
    }
}
