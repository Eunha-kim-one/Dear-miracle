import { useState } from 'react'
import Messenger from './components/messenger/Messenger.jsx'
import Board from './components/board/Board.jsx'
import './App.css'

function App() {

  // 테스트용 사용자 이름을 변수로 관리
  const currentUser = '은하'
  const userA = '유저A'
  const userB = '유저B'
  // 대화 가능한 상대들을 하나의 배열로 관리
  // 사용자가 늘어나면 배열에 데이터를 추가하면 됨
  const users = [userA, userB]

  const [isOpen, setIsOpen] = useState(false)
  const [isBoardOpen, setIsBoardOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: currentUser,
      receiver: userA,
      text: '안녕하세요!'
    },
    {
      id: 2,
      sender: userA,
      receiver: currentUser,
      text: '반가워요!'
    },
    {
      id: 3,
      sender: currentUser,
      receiver: userA,
      text: '디어미라클 V2입니다.'
    }
  ])

  return (
    <>
      <h1>Dear Miracle V2</h1>

      <button onClick={() => setIsOpen(true)}>
        메신저 열기
      </button>

      {isOpen && (
        <Messenger
          onClose={() => setIsOpen(false)}
          messages={messages}
          setMessages={setMessages}
          currentUser={currentUser}
          users={users}
        />
      )}

      {/* 게시판 */}
      <button onClick={() => setIsBoardOpen(true)}>
        게시판 열기
      </button>

      {isBoardOpen && (
        <Board onClose={() => setIsBoardOpen(false)} />
      )}
    </>

  )
}

export default App