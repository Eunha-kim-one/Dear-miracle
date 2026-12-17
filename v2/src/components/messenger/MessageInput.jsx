import { useState } from 'react'

// 부모에게 전송을 요청할 함수와 비활성화 여부를 전달받음
const MessageInput = ({ onSend, disabled }) => {

    // 입력 중인 글자는 이 컴포넌트에서만 관리
    const [input, setInput] = useState('')

    return (
        <div>
            {/* 입력창과 State를 연결 */}
            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="메시지를 입력하세요"
                disabled={disabled}
            />

            <button
                disabled={disabled}
                onClick={() => {
                    // 전송이 비활성화되어 있거나 빈 메시지라면 종료
                    if (disabled || input.trim() === '') {
                        return
                    }

                    // 부모에게 입력한 글자를 전달
                    // 발신자와 수신자가 누구인지는 이 컴포넌트가 알 필요 없음
                    onSend(input)

                    // 전송 요청 후 입력창 초기화
                    setInput('')
                }}
            >
                메시지 전송
            </button>
            
        </div>
    )
}

export default MessageInput