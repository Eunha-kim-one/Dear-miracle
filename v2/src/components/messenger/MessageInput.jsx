import { useState } from 'react'
import './MessageInput.css'

const MessageInput = ({ onSend, disabled }) => {

    const [text, setText] = useState('')

    // 전송 중인지 확인
    const [isSending, setIsSending] = useState(false)

    const handleSubmit = async (e) => {

        e.preventDefault()

        if (disabled || isSending || !text.trim()) {
            return
        }

        setIsSending(true)

        try {

            // 부모의 전송 함수가 끝날 때까지 기다림
            const success = await onSend(text)

            // 전송 성공 시에만 입력창 초기화
            if (success) {
                setText('')
            }

        } finally {
            setIsSending(false)
        }
    }

    return (
        <form
            className="message-input"
            onSubmit={handleSubmit}
        >

            <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="메시지를 입력하세요"
                disabled={disabled || isSending}
                maxLength={5000}
            />

            <button
                type="submit"
                disabled={disabled || isSending || !text.trim()}
            >
                {isSending ? '전송 중...' : '메시지 전송'}
            </button>

        </form>
    )
}

export default MessageInput