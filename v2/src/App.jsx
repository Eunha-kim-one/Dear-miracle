import { useState } from 'react'
import Messenger from './components/Messenger.jsx'
import Board from './components/Board.jsx'
import './App.css'

function App() {

  const [isOpen, setIsOpen] = useState(false)
  const [isBoardOpen, setIsBoardOpen] = useState(false)
  const [messages, setMessages] = useState([
    { id: 1, sender: '은하', text: '안녕하세요!' },
    { id: 2, sender: '유저A', text: '반가워요!' },
    { id: 3, sender: '은하', text: '디어미라클 V2입니다.' }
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