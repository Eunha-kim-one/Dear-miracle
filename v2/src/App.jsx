import { useState } from 'react'
import Messenger from './components/Messenger.jsx'
import Board from './components/Board.jsx'
import './App.css'

function App() {

  const [isOpen, setIsOpen] = useState(false)
  const [isBoardOpen, setIsBoardOpen] = useState(false)

  return (
    <>
      <h1>Dear Miracle V2</h1>

      <button onClick={() => setIsOpen(true)}>
        메신저 열기
      </button>

      {isOpen && (
        <Messenger onClose={() => setIsOpen(false)} />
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