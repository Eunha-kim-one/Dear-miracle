import React from 'react'
import WindowFrame from '../common/WindowFrame.jsx'
import { useState } from 'react'
import MessageBubble from './MessageBubble.jsx'
import ConversationList from './ConversationList.jsx'
import MessageInput from './MessageInput.jsx'

// App에서 닫기 함수, 메시지 배열, 메시지 변경 함수를 전달받음
// 메시지 State의 주인은 App이지만 Messenger에서도 변경을 요청할 수 있음
const Messenger = ({
    onClose,
    messages,
    setMessages,
    currentUser,
    users,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef
}) => {

    // 현재 선택된 대화 상대를 보관하는 State
    // 처음에는 아무 대화 상대도 선택하지 않은 상태
    const [selectedUser, setSelectedUser] = useState(null)

    // 전체 메시지 중 현재 선택한 상대와의 대화만 골라냄
    // filter는 원본 messages 배열을 변경하지 않음
    const filteredMessages = messages.filter((message) => (

        // 내가 선택한 상대에게 보낸 메시지
        (message.sender === currentUser &&
            message.receiver === selectedUser)

        || // 또는

        // 선택한 상대가 나에게 보낸 메시지
        (message.sender === selectedUser &&
            message.receiver === currentUser)
    ))

    // 자식 컴포넌트가 전달한 글자를 받아 메시지 객체로 만드는 함수
    const handleSend = (text) => {

        // 대화 상대가 없다면 메시지를 만들지 않음
        if (selectedUser === null) {
            return
        }

        // 기존 메시지를 유지하고 새로운 메시지 추가
        setMessages([
            ...messages,
            {
                id: Date.now(),
                sender: currentUser,
                receiver: selectedUser,
                text: text
            }
        ])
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

            {/* 분리한 대화 목록 컴포넌트 배치 */}
            <ConversationList
                users={users}
                onSelect={setSelectedUser}
            />

            {/* 선택된 상대와 주고받은 메시지만 화면에 표시 */}
            <p>대화 상대: {selectedUser}</p>
            {filteredMessages.map((message) => (
                <MessageBubble
                    key={message.id}
                    sender={message.sender}
                    text={message.text}
                    isMine={message.sender === currentUser}
                />
            ))}

            {/* 입력 및 전송 요청을 담당하는 자식 컴포넌트 */}
            <MessageInput
                onSend={handleSend}
                disabled={selectedUser === null}
            />

        </WindowFrame>
    )
}

export default Messenger