import React from 'react'

// 사용자 목록과 선택할 때 실행할 함수를 받음
const ConversationList = ({ users, onSelect }) => {
    return (
        <div>
            {users.map((user) => (
                <button
                    key={user.uid}
                    onClick={() => onSelect(user.uid)}
                >
                    {user.nickname}
                </button>
            ))}
        </div>
    )
}

export default ConversationList