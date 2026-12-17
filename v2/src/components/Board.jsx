import React from 'react'
import WindowFrame from './WindowFrame.jsx'

const Board = ({ onClose }) => {
  return (
        <WindowFrame title="게시판" onClose={onClose}>
            <p>게시글이 없습니다.</p>
        </WindowFrame>
    )
}

export default Board