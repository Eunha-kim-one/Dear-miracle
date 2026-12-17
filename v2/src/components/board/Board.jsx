import WindowFrame from '../common/WindowFrame.jsx'

// App에서 전달받은 창 제어 정보
const Board = ({
    onClose,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef
}) => {

    return (
        <WindowFrame
            title="게시판"
            onClose={onClose}
            zIndex={zIndex}
            onActivate={onActivate}
            position={position}
            setPosition={setPosition}
            titlebarRef={titlebarRef}
        >
            <p>게시글이 없습니다.</p>
        </WindowFrame>
    )
}

export default Board