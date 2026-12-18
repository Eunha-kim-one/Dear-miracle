import { useState, useEffect } from 'react'

import defaultWallpaper from '../assets/wallpaper.webp'
import bg1 from '../assets/wallpapers/bg(1).webp'
import bg2 from '../assets/wallpapers/bg.jpg'
import img01 from '../assets/wallpapers/img01.jpg'
import img02 from '../assets/wallpapers/img02.jpg'
import img03 from '../assets/wallpapers/img03.jpg'
import img04 from '../assets/wallpapers/img04.jpg'
import img05 from '../assets/wallpapers/img05.jpg'
import img06 from '../assets/wallpapers/img06.jpg'
import img07 from '../assets/wallpapers/img07.jpg'
import img08 from '../assets/wallpapers/img08.jpg'
import img09 from '../assets/wallpapers/img09.jpg'

// 선택할 수 있는 배경화면 목록
const wallpapers = [
    { id: 'default', url: defaultWallpaper },
    { id: 'bg1', url: bg1 },
    { id: 'bg2', url: bg2 },
    { id: 'img01', url: img01 },
    { id: 'img02', url: img02 },
    { id: 'img03', url: img03 },
    { id: 'img04', url: img04 },
    { id: 'img05', url: img05 },
    { id: 'img06', url: img06 },
    { id: 'img07', url: img07 },
    { id: 'img08', url: img08 },
    { id: 'img09', url: img09 }
]

// localStorage에서 사용할 저장 이름
const STORAGE_KEY = 'dear-miracle-v2-wallpaper'

// 저장된 배경화면 ID 불러오기
const getSavedWallpaperId = () => {

    try {
        const savedId = localStorage.getItem(STORAGE_KEY)

        return wallpapers.some(item => item.id === savedId)
            ? savedId
            : 'default'

    } catch {
        return 'default'
    }
}

export const useWallpaper = () => {

    // 저장된 배경화면으로 초기 상태 설정
    const [wallpaperId, setWallpaperId] =
        useState(getSavedWallpaperId)

    // 현재 선택된 배경화면 찾기
    const wallpaper = wallpapers.find(
        item => item.id === wallpaperId
    ) ?? wallpapers[0]

    // 배경화면 변경 시 화면과 저장소 동기화
    useEffect(() => {

        const previous = document.body.style.backgroundImage

        document.body.style.backgroundImage =
            `url("${wallpaper.url}")`

        try {
            localStorage.setItem(STORAGE_KEY, wallpaper.id)
        } catch {
            console.warn('배경화면 설정 저장 실패')
        }

        return () => {
            document.body.style.backgroundImage = previous
        }

    }, [wallpaper])

    // 특정 배경화면 선택
    const selectWallpaper = (id) => {

        if (wallpapers.some(item => item.id === id)) {
            setWallpaperId(id)
        }
    }

    // 현재 이미지와 다른 배경화면을 무작위 선택
    const changeWallpaper = () => {

        const candidates = wallpapers.filter(
            item => item.id !== wallpaperId
        )

        if (candidates.length === 0) return

        const next = candidates[
            Math.floor(Math.random() * candidates.length)
        ]

        selectWallpaper(next.id)
    }

    // 기본 배경화면 복원
    const resetWallpaper = () => {
        selectWallpaper('default')
    }

    return {
        wallpapers,
        wallpaper,
        selectWallpaper,
        changeWallpaper,
        resetWallpaper
    }
}