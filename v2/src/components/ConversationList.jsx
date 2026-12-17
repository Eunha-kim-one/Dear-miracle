import React from 'react'

// 사용자 목록과 선택할 때 실행할 함수를 받음
const ConversationList = ({ users, onSelect }) => {
  return (
    <div>
      {/* 사용자 배열을 순회하면서 각 사용자에 해당하는 버튼 생성 */}
      {users.map((user) => (
        <button
          key={user}
          // 버튼을 클릭하면 선택한 사용자 정보를 부모가 전달해 준 함수에 넘김
          onClick={() => onSelect(user)}
        >
          {user}
        </button>
      ))}
    </div>
  )
}

export default ConversationList