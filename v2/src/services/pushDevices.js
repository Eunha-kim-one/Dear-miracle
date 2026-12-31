import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { unregister, getMessaging } from 'firebase/messaging'
import { auth, app, db } from './firebase.js'
import { readDevice, saveDevice, MESSAGE_TAG } from '../utils/pushDevice.js'

const deviceRef = fid => doc(db, 'pushDevices', fid)

export async function linkDevice(uid, fid, isLeaving) {
    const previous = await readDevice()
    if (auth.currentUser?.uid !== uid || isLeaving()) throw new Error('계정이 바뀌었습니다.')
    await setDoc(deviceRef(fid), { ownerUid: uid, updatedAt: serverTimestamp() })
    if (auth.currentUser?.uid !== uid || isLeaving()) {
        if (auth.currentUser?.uid === uid) await deleteDoc(deviceRef(fid))
        throw new Error('계정이 바뀌었습니다.')
    }
    await saveDevice({ ownerUid: uid, fid, enabled: true })
    // 이전 FID가 이미 서버에서 정리된 경우에도 새 등록을 유지한다.
    if (previous?.ownerUid === uid && previous.fid !== fid) {
        await deleteDoc(deviceRef(previous.fid)).catch(() => console.warn('이전 기기 정리 실패'))
    }
}

// 먼저 이 브라우저의 표시를 중단한다. 네트워크가 끊기면 다음 로그인 때 재시도한다.
export async function unlinkDevice(uid) {
    const device = await readDevice()
    if (!device || device.ownerUid !== uid) return
    await saveDevice({ ...device, enabled: false })
    try {
        const registration = await navigator.serviceWorker?.getRegistration()
        const notifications = await registration?.getNotifications?.({ tag: MESSAGE_TAG })
        notifications?.forEach(notification => notification.close())
    } catch {
        console.warn('기존 알림 닫기 실패')
    }
    const results = await Promise.allSettled([
        deleteDoc(deviceRef(device.fid)),
        unregister(getMessaging(app))
    ])
    if (results[0].status === 'rejected') throw results[0].reason
    const current = await readDevice()
    if (current?.ownerUid === uid && current.fid === device.fid && !current.enabled) {
        await saveDevice(null)
    }
}
