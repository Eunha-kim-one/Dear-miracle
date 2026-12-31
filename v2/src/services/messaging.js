import {
    getMessaging,
    isSupported,
    register,
    onRegistered,
    onMessage
} from 'firebase/messaging'

import { app } from './firebase.js'

// 현재 브라우저를 푸시 알림 수신 대상으로 등록
export const registerNotifications = async () => {

    // 개발 서버에서는 서비스 워커를 사용하지 않음
    if (!import.meta.env.PROD) {
        throw new Error('Preview 환경에서 실행해 주세요.')
    }

    // 브라우저의 알림 기능 지원 여부 확인
    if (
        !('Notification' in window) ||
        !('serviceWorker' in navigator)
    ) {
        throw new Error('알림을 지원하지 않는 브라우저입니다.')
    }

    // VAPID 공개 키 가져오기
    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY

    if (!vapidKey) {
        throw new Error('VAPID 키가 설정되지 않았습니다.')
    }

    // 사용자에게 알림 수신 권한 요청
    const permission = await Notification.requestPermission()

    if (permission !== 'granted') {
        throw new Error('알림 수신이 허용되지 않았습니다.')
    }

    if (!(await isSupported())) {
        throw new Error('FCM을 지원하지 않는 환경입니다.')
    }

    // 기존 서비스 워커 가져오기
    const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() =>
            reject(new Error('서비스 워커 등록을 확인해 주세요.')), 10000))
    ])

    const messaging = getMessaging(app)

    let unsubscribe
    let timeout
    const registered = new Promise(resolve => {
        unsubscribe = onRegistered(messaging, resolve)
    })
    try {
        const [, fid] = await Promise.race([
            Promise.all([register(messaging, { vapidKey, serviceWorkerRegistration: registration }), registered]),
            new Promise((_, reject) => {
                timeout = setTimeout(() => reject(new Error('기기 등록 시간이 초과됐어요. 다시 시도해 주세요.')), 20000)
            })
        ])
        if (!fid) throw new Error('기기 등록을 다시 시도해 주세요.')
        return fid
    } finally {
        clearTimeout(timeout)
        unsubscribe()
    }
}

export function watchNotifications(onReceive, onChange) {
    const messaging = getMessaging(app)
    const stopMessages = onMessage(messaging, onReceive)
    const stopChanges = onRegistered(messaging, onChange)
    return () => {
        stopMessages()
        stopChanges()
    }
}
