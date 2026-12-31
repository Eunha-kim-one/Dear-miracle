import { useCallback, useEffect, useState, useRef } from 'react'
import { acceptsMessage, readDevice, saveDevice, MESSAGE_NOTICE, showMessageNotification } from '../utils/pushDevice.js'
import { linkDevice, unlinkDevice } from '../services/pushDevices.js'
import { registerNotifications, watchNotifications } from '../services/messaging.js'

export const useNotifications = (uid) => {
    const [status, setStatus] = useState('idle')
    const [notice, setNotice] = useState('')
    const working = useRef(false)
    const leaving = useRef(false)

    // 열려 있는 탭은 서버 함수의 배포 여부와 무관하게 실시간 구독을 사용한다.
    const onIncoming = useCallback(async () => {
        const data = { type: 'new-message', ownerUid: uid }
        try {
            if (leaving.current || !acceptsMessage(await readDevice(), data)) return
            if (document.visibilityState === 'visible') {
                setNotice(MESSAGE_NOTICE)
            } else if (globalThis.Notification?.permission === 'granted') {
                const registration = await navigator.serviceWorker?.getRegistration()
                if (registration) await showMessageNotification(registration, data)
            }
        } catch {
            console.warn('실시간 알림 표시 실패')
        }
    }, [uid])

    useEffect(() => {
        let active = true
        async function restore() {
            const device = await readDevice()
            if (!active || working.current || !device) return
            if (device.ownerUid !== uid) {
                if (device.enabled) await saveDevice({ ...device, enabled: false })
                return
            }
            if (!device.enabled || globalThis.Notification?.permission !== 'granted') {
                await unlinkDevice(uid)
                return
            }
            setStatus('registered')
        }
        restore().catch(() => console.warn('기기 등록 상태 확인 실패'))
        return () => { active = false }
    }, [uid])

    useEffect(() => {
        if (status !== 'registered') return
        return watchNotifications(async ({ data }) => {
            if (data?.ownerUid === uid && acceptsMessage(await readDevice(), data)) {
                setNotice(MESSAGE_NOTICE)
            }
        }, async fid => {
            const device = await readDevice()
            if (device?.enabled && device.ownerUid === uid && !leaving.current && device.fid !== fid) {
                await linkDevice(uid, fid, () => leaving.current).catch(() => setNotice('알림을 다시 설정해 주세요.'))
            }
        })
    }, [status, uid])

    const toggleNotifications = async () => {
        if (working.current || leaving.current) return
        const disabling = status === 'registered'
        working.current = true
        setStatus('registering')
        try {
            if (disabling) {
                await unlinkDevice(uid)
            } else {
                const fid = await registerNotifications()
                if (leaving.current) return
                await linkDevice(uid, fid, () => leaving.current)
            }
            setStatus(disabling ? 'idle' : 'registered')
            setNotice(disabling ? '이 기기의 알림을 껐어요.' : '이 기기에서 새 쪽지 알림을 받아요.')
        } catch (error) {
            setStatus('idle')
            setNotice(error.code ? '알림 설정 실패. 연결과 기기 등록 권한을 확인해 주세요.' : error.message)
        } finally {
            working.current = false
        }
    }

    const logout = async signOut => {
        if (leaving.current) return
        leaving.current = true
        try {
            // 오프라인이어도 로그아웃은 가능해야 한다.
            await Promise.race([unlinkDevice(uid), new Promise(resolve => setTimeout(resolve, 3500))])
        } catch {
            console.warn('알림 해제 대기 중')
        } finally {
            await signOut()
            leaving.current = false
        }
    }

    return { status, notice, setNotice, toggleNotifications, logout, onIncoming }
}
