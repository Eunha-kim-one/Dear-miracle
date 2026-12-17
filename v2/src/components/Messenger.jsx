import React from 'react'
import WindowFrame from './WindowFrame.jsx'
import { useState } from 'react'
import MessageBubble from './MessageBubble.jsx'

// App에서 닫기 함수, 메시지 배열, 메시지 변경 함수를 전달받음
// 메시지 State의 주인은 App이지만 Messenger에서도 변경을 요청할 수 있음
const Messenger = ({ onClose, messages, setMessages }) => {
    

    // 사용자가 입력창에 작성한 글자를 보관하는 공간
    // input: 현재 입력된 글자
    // setInput: 입력된 글자를 변경하는 함수
    // useState(''): 처음에는 아무 글자도 없는 상태
    const [input, setInput] = useState('')
    // 현재 사용자를 나타내는 임시 변수
    // 나중에는 실제 로그인 정보로 교체할 예정
    const currentUser = '은하'

    return (
        <WindowFrame title="메신저" onClose={onClose}>
            {messages.map((message) => (
                <MessageBubble
                    key={message.id}
                    sender={message.sender}
                    text={message.text}
                    isMine={message.sender === currentUser}
                />
            ))}
            {/* 메시지를 작성하는 입력창 */}
            <input
                // value: 입력창에 보여줄 글자
                value={input}

                // onChange: 입력창의 내용이 바뀔 때 실행
                // e: 발생한 이벤트의 정보를 담은 객체
                // e.target: 이벤트가 발생한 입력창
                // e.target.value: 입력창에 현재 적힌 글자
                // setInput(): 입력된 글자를 State에 저장
                onChange={(e) => setInput(e.target.value)}

                placeholder="메시지를 입력하세요"
            />

            <button onClick={() => {
                // 빈 메시지 검사 코드 추가
                // 입력값의 앞뒤 공백을 제거한 뒤 빈 문자열인지 검사
                // 내용이 없으면 함수 실행을 종료하여 메시지 전송을 막음

                if (input.trim() === '') {
                    return
                }


                // 기존 메시지들을 유지하면서 새 메시지를 추가
                setMessages([
                    ...messages,
                    {
                        id: Date.now(),
                        sender: '은하',
                        text: input
                    }
                ])

                // 입력창에 적혀 있는 내용을 빈 문자열로 변경
                setInput('')
            }}>
                메시지 전송
            </button>

        </WindowFrame>
    )
}

export default Messenger