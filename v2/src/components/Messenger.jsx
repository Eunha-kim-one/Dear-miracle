import React from 'react'
import WindowFrame from './WindowFrame.jsx'
import { useState } from 'react'
import MessageBubble from './MessageBubble.jsx'

// App에서 닫기 함수, 메시지 배열, 메시지 변경 함수를 전달받음
// 메시지 State의 주인은 App이지만 Messenger에서도 변경을 요청할 수 있음
const Messenger = ({
    onClose, messages, setMessages, currentUser, users
}) => {

    // 사용자가 입력창에 작성한 글자를 보관하는 공간
    // input: 현재 입력된 글자
    // setInput: 입력된 글자를 변경하는 함수
    // useState(''): 처음에는 아무 글자도 없는 상태
    const [input, setInput] = useState('')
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


    return (
        <WindowFrame title="메신저" onClose={onClose}>
            {/* 사용자 배열을 순회하면서 각 사용자에 해당하는 버튼 생성 */}
            {users.map((user) => (
                <button
                    key={user}
                    onClick={() => setSelectedUser(user)}
                >
                    {user}
                </button>
            ))}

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
                // 대화 상대를 선택하지 않았다면 전송하지 않고 종료
                if (selectedUser === null) {
                    return
                }
                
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
                        sender: currentUser,
                        receiver: selectedUser, // 현재 선택된 상대를 수신자로 지정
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