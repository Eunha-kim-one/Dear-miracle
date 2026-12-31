import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { warn } from 'firebase-functions/logger'
import { notifyRecipient } from './notify.js'

initializeApp()

export const notifyNewMessage = onDocumentCreated({
    document: 'messages/{messageId}',
    region: 'asia-northeast3',
    maxInstances: 3
}, async (event) => {
    if (!event.data) return
    // 메시지를 이미 열었거나 삭제했다면 뒤늦게 알림을 보내지 않는다.
    const message = (await event.data.ref.get()).data()
    if (!message || message.read !== false || !message.toUid) return
    const devices = await getFirestore().collection('pushDevices')
        .where('ownerUid', '==', message.toUid).get()
    const result = await notifyRecipient(message, devices.docs,
        payload => getMessaging().send(payload))
    if (result.failed) warn('알림 발송 일부 실패', result)
})
