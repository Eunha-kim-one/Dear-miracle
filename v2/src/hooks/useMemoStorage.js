import { useState, useEffect } from 'react'

// 메모를 저장할 localStorage 키
const STORAGE_KEY = 'dear-miracle-v2-memo'

// 기존 메모 불러오기
const loadMemo = () => {

    try {
        return localStorage.getItem(STORAGE_KEY) ?? ''
    } catch {
        return ''
    }
}

export const useMemoStorage = () => {

    const [text, setText] = useState(loadMemo)

    // 메모 내용이 변경되면 자동 저장
    useEffect(() => {

        try {
            if (text === '') {
                localStorage.removeItem(STORAGE_KEY)
            } else {
                localStorage.setItem(STORAGE_KEY, text)
            }

        } catch {
            console.warn('메모 저장 실패')
        }

    }, [text])

    // 메모 초기화
    const clearMemo = () => {
        setText('')
    }

    return {
        text,
        setText,
        clearMemo
    }
}