import { useRef } from 'react'
import './WindowFrame.css'

// 모든 창에서 공통으로 사용하는 제목 표시줄과 콘텐츠 영역
const WindowFrame = ({
    title,
    onClose,
    children,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef,
    className = ''
}) => {

    // 드래그 시작 시점의 정보를 보관하는 상자
    // 화면에 표시할 정보가 아니므로 useRef 사용
    // null은 아직 기록된 시작 위치가 없다는 뜻
    const dragStart = useRef(null)

    // 기존 handlePointerDown 함수는 이 아래에 유지

    // 제목 표시줄을 누른 순간 실행되는 함수
    // 제목 표시줄을 누른 순간의 포인터 및 창 위치를 기록
    const handlePointerDown = (e) => {

        // 모바일에서는 창 위치를 고정
        if (window.matchMedia('(max-width: 768px)').matches) return

        // 닫기 버튼을 눌렀을 때는 드래그를 시작하지 않음
        if (e.target.closest('button')) {
            return
        }

        // 드래그 시작 시점의 정보를 저장
        dragStart.current = {
            pointerX: e.clientX,
            pointerY: e.clientY,
            windowX: position.x,
            windowY: position.y
        }

        console.log('드래그 시작 정보:', dragStart.current)
        // 포인터가 제목 표시줄 밖으로 벗어나더라도
        // 해당 제목 표시줄이 계속 포인터 이벤트를 받도록 설정
        e.currentTarget.setPointerCapture(e.pointerId)
    }


    // 포인터가 움직일 때 실행되는 함수
    const handlePointerMove = (e) => {

        // 드래그를 시작하지 않았다면 창을 움직이지 않음
        if (dragStart.current === null) {
            return
        }

        // 현재 포인터 위치에서 처음 누른 위치를 빼서 이동량 계산
        const deltaX = e.clientX - dragStart.current.pointerX
        const deltaY = e.clientY - dragStart.current.pointerY

        // 드래그 시작 당시의 창 위치에 이동량을 더함
        setPosition({
            x: dragStart.current.windowX + deltaX,
            y: dragStart.current.windowY + deltaY
        })
    }

    // 포인터를 놓으면 드래그 시작 정보를 삭제
    const handlePointerUp = () => {
        dragStart.current = null
    }

    return (
        <div className={`window-frame ${className}`}

            // 창을 누르면 부모에게 활성화 요청
            onPointerDown={onActivate}

            // 창의 위치와 앞뒤 순서를 함께 적용
            style={{
                left: position.x,
                top: position.y,
                zIndex: zIndex
            }}
        >

            {/* 창의 제목 표시줄 */}
            <div
                className="titlebar"
                ref={titlebarRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onLostPointerCapture={handlePointerUp}
            >

                <div className="title-left">
                    {/* 기존 디어미라클의 작은 사각형 장식 */}
                    <div className="dot" />

                    <h2 className="title">{title}</h2>
                </div>

                <div className="title-btns">
                    {/* 부모에게 전달받은 닫기 함수 실행 */}
                    <button
                        className="btn"
                        onClick={onClose}
                        aria-label="창 닫기"
                    >
                        ×
                    </button>
                </div>

            </div>

            {/* 메신저 또는 게시판의 실제 콘텐츠 */}
            <div className="window-content">
                {children}
            </div>

        </div>
    )
}

export default WindowFrame