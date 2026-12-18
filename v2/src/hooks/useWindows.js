import { useState, useRef, useEffect } from 'react'
import { restoreWindowIfOutside } from '../utils/window.js'

// 창별 기본 위치
const initialPositions = {
    messenger: { x: 150, y: 50 },
    board: { x: 650, y: 100 }
}

// 모든 창의 상태를 관리하는 커스텀 훅
export const useWindows = (resetKey) => {

    // 창별 제목 표시줄 참조
    const messengerTitlebarRef = useRef(null)
    const boardTitlebarRef = useRef(null)

    // 창 이름으로 해당 Ref를 찾을 수 있도록 객체로 관리
    const titlebarRefs = {
        messenger: messengerTitlebarRef,
        board: boardTitlebarRef
    }

    // 열려 있는 창 관리
    const [openWindows, setOpenWindows] = useState({})

    // 전체 창의 위치 관리
    const [positions, setPositions] = useState(initialPositions)

    // 가장 앞에 표시할 창
    const [activeWindow, setActiveWindow] = useState(null)

    // 특정 창의 위치 변경
    const setWindowPosition = (name, position) => {

        setPositions((previous) => ({
            ...previous,
            [name]: position
        }))
    }

    // 특정 창 열기 및 활성화
    const openWindow = (name) => {

        setOpenWindows((previous) => ({
            ...previous,
            [name]: true
        }))

        setActiveWindow(name)

        // 창이 화면 밖에 있다면 복구
        restoreWindowIfOutside(
            titlebarRefs[name],
            (position) => setWindowPosition(name, position),
            initialPositions[name]
        )
    }

    // 특정 창 닫기
    const closeWindow = (name) => {

        setOpenWindows((previous) => ({
            ...previous,
            [name]: false
        }))

        // 닫힌 창이 활성 창이었다면 남아 있는 창을 활성화
        setActiveWindow((previous) => {

            if (previous !== name) return previous

            return Object.keys(openWindows).find(
                (key) => key !== name && openWindows[key]
            ) ?? null
        })
    }

    // 로그인 계정이 변경되면 창 초기화
    useEffect(() => {

        setOpenWindows({})
        setActiveWindow(null)

    }, [resetKey])

    // 각 창에서 사용할 공통 props 생성
    const getWindowProps = (name) => ({

        onClose: () => closeWindow(name),

        position: positions[name],

        setPosition: (position) =>
            setWindowPosition(name, position),

        titlebarRef: titlebarRefs[name],

        zIndex: activeWindow === name ? 2 : 1,

        isActive: activeWindow === name,

        onActivate: () => setActiveWindow(name)
    })

    // App.jsx에서 필요한 기능만 반환
    return {
        openWindows,
        openWindow,
        getWindowProps
    }
}