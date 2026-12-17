import './WindowFrame.css'

// 모든 창에서 공통으로 사용하는 제목 표시줄과 콘텐츠 영역
const WindowFrame = ({ title, onClose, children }) => {
    return (
        <div className="window-frame">

            {/* 창의 제목 표시줄 */}
            <div className="titlebar">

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