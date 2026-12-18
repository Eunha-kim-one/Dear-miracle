import {
    precacheAndRoute,
    cleanupOutdatedCaches
} from 'workbox-precaching'

// 이전 Workbox 캐시 정리
cleanupOutdatedCaches()

// 빌드된 정적 파일을 미리 캐싱하고 요청 처리
precacheAndRoute(self.__WB_MANIFEST)