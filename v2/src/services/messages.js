import { db } from './firebase.js'
import { createIncomingListener } from '../utils/messages.js'

import {
    collection,
    addDoc,
    query,
    where,
    onSnapshot,
    serverTimestamp,
    doc,
    updateDoc
} from 'firebase/firestore'

// 메시지 컬렉션 위치
const messagesRef = collection(db, 'messages')

// 메시지를 Firestore에 저장하는 함수
export const sendMessage = async ({
    senderUid,
    receiverUid,
    sender,
    receiver,
    text,
    postId = ''
}) => {

    await addDoc(messagesRef, {
        fromUid: senderUid,
        toUid: receiverUid,
        from: sender,
        to: receiver,
        body: text,
        postId: postId,
        read: false,
        createdAt: serverTimestamp()
    })
}

// Firestore 데이터를 React에서 사용할 형태로 변환
const convertMessages = (snapshot) => {
    return snapshot.docs.map((item) => {

        const data = item.data({
            serverTimestamps: 'estimate'
        })

        return {
            id: item.id,
            senderUid: data.fromUid,
            receiverUid: data.toUid,
            sender: data.from,
            receiver: data.to,
            text: data.body,
            read: data.read,
            createdAt: data.createdAt,
            postId: data.postId ?? ''
        }
    })
}

// 내가 주고받은 메시지를 실시간으로 감시
export const watchMessages = (uid, callback, onError, onIncoming) => {

    let sentMessages = null
    let receivedMessages = null

    // 감시가 정상적으로 진행 중인지 확인
    let active = true

    // 보낸 메시지 검색 조건
    const sentQuery = query(
        messagesRef,
        where('fromUid', '==', uid)
    )

    // 받은 메시지 검색 조건
    const receivedQuery = query(
        messagesRef,
        where('toUid', '==', uid)
    )

    // 보낸 메시지와 받은 메시지를 합치는 함수
    const combineMessages = () => {

        if (!active || !sentMessages || !receivedMessages) {
            return
        }

        const messages = [
            ...sentMessages,
            ...receivedMessages
        ]

        // 오래된 메시지부터 정렬
        messages.sort((a, b) =>
            (a.createdAt?.toMillis() ?? 0)
            - (b.createdAt?.toMillis() ?? 0)
        )

        callback(messages)
    }

    // 조회 실패 처리
    const handleError = (error) => {
        if (!active) return
        active = false
        onError(error)
    }

    // 보낸 메시지 감시
    const unsubscribeSent = onSnapshot(
        sentQuery,
        (snapshot) => {
            sentMessages = convertMessages(snapshot)
            combineMessages()
        },
        handleError
    )

    // 받은 메시지 감시
    const checkIncoming = createIncomingListener(onIncoming)
    const unsubscribeReceived = onSnapshot(
        receivedQuery,
        { includeMetadataChanges: true },
        (snapshot) => {
            receivedMessages = convertMessages(snapshot)
            combineMessages()
            if (active) checkIncoming(snapshot)
        },
        handleError
    )

    // 두 감시를 모두 종료하는 함수 반환
    return () => {
        active = false
        unsubscribeSent()
        unsubscribeReceived()
    }
}

// 여러 메시지를 읽음 상태로 변경
export const markMessagesRead = async (messageIds) => {

    // 변경할 메시지가 없다면 종료
    if (messageIds.length === 0) return

    await Promise.all(
        messageIds.map((id) =>
            updateDoc(
                doc(db, 'messages', id),
                { read: true }
            )
        )
    )
}
