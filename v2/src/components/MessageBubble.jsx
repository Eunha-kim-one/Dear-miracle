import React from 'react'
import './MessageBubble.css'

// 부모 컴포넌트에서 발신자와 메시지 내용을 Props로 전달받음
const MessageBubble = ({ sender, text, isMine }) => {
    return (
        // isMine이 true이면 mine 클래스 적용
        // false이면 other 클래스 적용
        <div className={isMine ? 'message-bubble mine' : 'message-bubble other'}>
            <strong>{sender}</strong>
            <p>{text}</p>
        </div>
    )
}

export default MessageBubble