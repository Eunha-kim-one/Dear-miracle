// 캐시에서 불러온 대화와 첫 서버 응답은 기존 기록으로 처리한다.
export function createIncomingListener(onIncoming) {
    let ready = false
    return snapshot => {
        if (snapshot.metadata.fromCache) return
        if (ready && snapshot.docChanges().some(change =>
            change.type === 'added' && change.doc.data().read === false)) {
            onIncoming?.()
        }
        ready = true
    }
}

// 내가 받은 안 읽은 메시지 찾기
// senderUid가 지정되면 특정 상대의 메시지만 찾음
export const getUnreadMessages = (
    messages,
    currentUserUid,
    senderUid = null
) => {

    if (!currentUserUid) return []

    return messages.filter((message) =>
        message.receiverUid === currentUserUid &&
        message.read === false &&
        (
            senderUid === null ||
            message.senderUid === senderUid
        )
    )
}

// 메시지에서 전송 시각 가져오기
const getMessageTime = (message) => {
    return message.createdAt?.toMillis() ?? 0
}

// 최근 대화 목록과 나머지 사용자 목록 구하기
export const getConversationLists = (
    messages,
    users,
    currentUserUid
) => {

    // 상대 UID별로 메시지를 묶을 공간
    const grouped = new Map()

    // 메시지를 하나씩 확인
    for (const message of messages) {

        let peerUid

        // 내가 보낸 메시지라면 수신자가 대화 상대
        if (message.senderUid === currentUserUid) {
            peerUid = message.receiverUid
        }

        // 내가 받은 메시지라면 발신자가 대화 상대
        else if (message.receiverUid === currentUserUid) {
            peerUid = message.senderUid
        }

        // 나와 관계없는 메시지는 제외
        else {
            continue
        }

        if (!peerUid || peerUid === currentUserUid) continue

        // 처음 발견한 대화 상대라면 배열 생성
        if (!grouped.has(peerUid)) {
            grouped.set(peerUid, [])
        }

        // 해당 상대의 메시지 배열에 추가
        grouped.get(peerUid).push(message)
    }

    const recentConversations = []

    // 상대별 대화 정보 만들기
    for (const [uid, conversationMessages] of grouped) {

        const user = users.find(
            (item) => item.uid === uid
        )

        // 가장 최근 메시지 찾기
        const latest = conversationMessages.reduce(
            (previous, current) =>
                getMessageTime(current) >= getMessageTime(previous)
                    ? current
                    : previous
        )

        const isMine = latest.senderUid === currentUserUid

        recentConversations.push({
            uid: uid,
            nickname: user?.nickname ||
                (isMine ? latest.receiver : latest.sender) ||
                '알 수 없는 사용자',

            lastMessage: latest.text,
            lastMessageTime: getMessageTime(latest),
            lastMessageIsMine: isMine,

            unreadCount: getUnreadMessages(
                conversationMessages,
                currentUserUid
            ).length,

            isAvailable: Boolean(user)
        })
    }

    // 최근 대화가 가장 위에 오도록 정렬
    recentConversations.sort(
        (a, b) => b.lastMessageTime - a.lastMessageTime
    )

    // 아직 대화한 적 없는 사용자
    const otherUsers = users.filter(
        (user) =>
            user.uid !== currentUserUid &&
            !grouped.has(user.uid)
    )

    return {
        recentConversations,
        otherUsers
    }
}
