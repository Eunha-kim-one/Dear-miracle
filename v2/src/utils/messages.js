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
