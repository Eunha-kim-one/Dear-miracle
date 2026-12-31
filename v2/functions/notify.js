const expiredCodes = new Set([
    'messaging/installation-id-not-registered',
    'messaging/registration-token-not-registered'
])

// Firestore 문서는 소유자별로 조회한다. 알림에 글 내용이나 발신자 정보를 싣지 않는다.
export async function notifyRecipient(message, devices, send) {
    const result = { sent: 0, expired: 0, failed: 0 }
    if (!message?.toUid || !message.fromUid || message.read !== false ||
        message.toUid === message.fromUid) return result

    const targets = devices.filter(device => device.data().ownerUid === message.toUid)
    for (let start = 0; start < targets.length; start += 20) {
        await Promise.all(targets.slice(start, start + 20).map(async device => {
            try {
                await send({
                    fid: device.id,
                    data: { type: 'new-message', ownerUid: message.toUid },
                    webpush: { headers: { TTL: '300', Urgency: 'high' } }
                })
                result.sent++
            } catch (error) {
                if (expiredCodes.has(error.code)) {
                    try {
                        // 전송 도중 갱신된 등록 정보는 지우지 않는다.
                        await device.ref.delete({ lastUpdateTime: device.updateTime })
                        result.expired++
                        return
                    } catch {
                        // 다음 발송 시 재확인
                    }
                }
                result.failed++
            }
        }))
    }
    return result
}
