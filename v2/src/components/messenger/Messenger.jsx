import WindowFrame from '../common/WindowFrame.jsx'
import { useState } from 'react'
import MessageBubble from './MessageBubble.jsx'
import ConversationList from './ConversationList.jsx'
import MessageInput from './MessageInput.jsx'
import { sendMessage } from '../../services/messages.js'

const Messenger = ({
    onClose,
    messages,
    messagesError,
    currentUser,
    currentUserUid,
    users,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef
}) => {

    // 선택한 대화 상대의 UID 저장
    const [selectedUserUid, setSelectedUserUid] = useState(null)

    // 메시지 전송 오류 관리
    const [sendError, setSendError] = useState('')

    // 선택한 UID와 일치하는 사용자 정보 찾기
    const selectedUser = users.find(
        (user) => user.uid === selectedUserUid
    )

    // 선택한 상대와 주고받은 메시지만 추출
    const filteredMessages = messages.filter((message) => (

        (message.senderUid === currentUserUid &&
            message.receiverUid === selectedUserUid)

        ||

        (message.senderUid === selectedUserUid &&
            message.receiverUid === currentUserUid)
    ))

    // 실제 메시지 전송 함수
    const handleSend = async (text) => {

        const cleanText = text.trim()

        // 대화 상대가 없거나 내용이 비어 있으면 종료
        if (!selectedUser || !cleanText) {
            return false
        }

        setSendError('')

        try {

            // messages.js의 저장 함수 호출
            await sendMessage({
                senderUid: currentUserUid,
                receiverUid: selectedUser.uid,
                sender: currentUser,
                receiver: selectedUser.nickname,
                text: cleanText
            })

            // 전송 성공
            return true

        } catch (error) {

            console.error('메시지 전송 실패:', error.code)
            setSendError('메시지 전송에 실패했습니다.')

            return false
        }
    }

    return (
        <WindowFrame
            title="메신저"
            onClose={onClose}
            zIndex={zIndex}
            onActivate={onActivate}
            position={position}
            setPosition={setPosition}
            titlebarRef={titlebarRef}
        >

            <ConversationList
                users={users}
                onSelect={setSelectedUserUid}
            />

            {users.length === 0 && (
                <p>등록된 대화 상대가 없습니다.</p>
            )}

            <p>
                대화 상대: {selectedUser?.nickname}
            </p>

            {messagesError && <p>{messagesError}</p>}

            {filteredMessages.map((message) => (
                <MessageBubble
                    key={message.id}
                    sender={message.sender}
                    text={message.text}
                    isMine={message.senderUid === currentUserUid}
                />
            ))}

            <MessageInput
                onSend={handleSend}
                disabled={!selectedUser}
            />

            {sendError && <p>{sendError}</p>}

        </WindowFrame>
    )
}

export default Messenger