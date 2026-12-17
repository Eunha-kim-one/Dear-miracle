import WindowFrame from '../common/WindowFrame.jsx'

// App에서 전달받은 창 제어 정보를 WindowFrame으로 전달
const Board = ({ onClose, zIndex, onActivate }) => {
    return (
        <WindowFrame
            title="게시판"
            onClose={onClose}
            zIndex={zIndex}
            onActivate={onActivate}
        >
            <p>게시글이 없습니다.</p>
        </WindowFrame>
    )
}

export default Board