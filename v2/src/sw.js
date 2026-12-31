import {
    precacheAndRoute,
    cleanupOutdatedCaches
} from 'workbox-precaching'

import { initializeApp } from 'firebase/app'
import {
    getMessaging,
    onBackgroundMessage
} from 'firebase/messaging/sw'

import { showMessageNotification, MESSAGE_TAG } from './utils/pushDevice.js'
import { firebaseConfig } from './services/firebaseConfig.js'

// 이전 Workbox 캐시 정리
cleanupOutdatedCaches()

// 새 버전의 캐싱이 끝나면 다음 탐색부터 최신 앱을 사용한다.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// 정적 파일 캐싱 및 요청 처리
precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('notificationclick', event => {
    if (event.notification.tag !== MESSAGE_TAG) return
    event.notification.close()
    event.waitUntil((async () => {
        const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        const tab = tabs.find(client => new URL(client.url).pathname === '/')
        if (tab) {
            await tab.focus()
            tab.postMessage({ type: 'open-messenger' })
        } else {
            await self.clients.openWindow('/#messenger')
        }
    })())
})

// 서비스 워커 전용 Firebase 초기화
const app = initializeApp(firebaseConfig)

// 푸시 메시지를 수신할 준비
const messaging = getMessaging(app)

// 데이터 전용 푸시. 로그아웃했거나 다른 계정에 온 알림은 표시하지 않는다.
onBackgroundMessage(messaging, ({ data }) => showMessageNotification(self.registration, data))
