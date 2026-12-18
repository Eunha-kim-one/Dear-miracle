import { useEffect, useRef } from 'react'
import { useMemoStorage } from '../../hooks/useMemoStorage.js'
import './Memo.css'

const Memo = () => {

    const { text, setText, clearMemo } = useMemoStorage()

    const textareaRef = useRef(null)

    // 메모 길이에 맞춰 입력창 높이 조절
    useEffect(() => {

        const textarea = textareaRef.current

        if (!textarea) return

        textarea.style.height = 'auto'
        textarea.style.height = `${textarea.scrollHeight}px`

    }, [text])

    // 메모 복사
    const handleCopy = async () => {

        try {
            await navigator.clipboard.writeText(text)
            alert('복사되었습니다.')

        } catch {
            alert('복사에 실패했습니다.')
        }
    }

    // 메모를 지우기 전에 사용자 확인
    const handleClear = () => {

        if (confirm('메모를 지울까요?')) {
            clearMemo()
        }
    }

    return (
        <div className="memo-win">

            <div className="memo-header">
                <span>Memo</span>

                <div className="memo-actions">

                    <button
                        title="메모 복사"
                        aria-label="메모 복사"
                        onClick={handleCopy}
                    >
                        ⧉
                    </button>

                    <button
                        title="메모 지우기"
                        aria-label="메모 지우기"
                        onClick={handleClear}
                    >
                        ×
                    </button>

                </div>
            </div>

            <textarea
                className="memo-area"
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Notes for profiles / relations..."
                aria-label="메모 내용"
            />

        </div>
    )
}

export default Memo