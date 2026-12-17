import React from 'react'

// Props를 사용하는 이유 : 컴포넌트를 재사용하기 위해서.
// Props가 있으면 사용하는 쪽에서 제목을 자유롭게 지정할 수 있음 
const WindowFrame = ({ title, onClose, children }) => {
    return (
        <div className="window-frame">

            <h2>{title}</h2>
            <button onClick={onClose}>
                닫기
            </button>

            <div className="window-content">
                {children}
            </div>

        </div>
    )
}

export default WindowFrame