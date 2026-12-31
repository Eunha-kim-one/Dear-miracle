// 페이지와 서비스 워커가 같은 등록 상태를 본다. Workbox 프리캐시와 분리한다.
const CACHE_NAME = 'dear-miracle-device-v1'
const KEY = '/__dear_miracle_device__'

export async function readDevice() {
    if (!globalThis.caches) return null
    const cache = await caches.open(CACHE_NAME)
    const response = await cache.match(KEY)
    return response ? response.json() : null
}

export async function saveDevice(device) {
    const cache = await caches.open(CACHE_NAME)
    if (device) await cache.put(KEY, Response.json(device))
    else await cache.delete(KEY)
}

export function acceptsMessage(device, data) {
    return Boolean(device?.enabled && device.ownerUid &&
        data?.type === 'new-message' && data.ownerUid === device.ownerUid)
}

export const MESSAGE_NOTICE = '새 쪽지가 도착했어요.'
export const MESSAGE_TAG = 'dear-miracle-dm'

export async function showMessageNotification(registration, data) {
    if (!acceptsMessage(await readDevice(), data)) return
    // 실시간 수신과 FCM이 동시에 와도 OS에는 하나만 표시한다.
    await registration.showNotification('Dear Miracle', {
        body: MESSAGE_NOTICE,
        icon: '/appicons/icon002sky_192.png',
        tag: MESSAGE_TAG,
        renotify: false
    })
}
