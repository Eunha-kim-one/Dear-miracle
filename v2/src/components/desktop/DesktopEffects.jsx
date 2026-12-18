import { useState, useEffect } from 'react'
import { createStickers } from '../../utils/stickers.js'

import camera from '../../assets/stickers/camera.webp'
import flower from '../../assets/stickers/flower-dot.webp'
import headphone from '../../assets/stickers/headphone.webp'
import videoTape from '../../assets/stickers/video-tape.webp'
import wings from '../../assets/stickers/wings.webp'
import radio from '../../assets/stickers/radio.webp'
import rainbow from '../../assets/stickers/rainbow.webp'

import './DesktopEffects.css'

const STICKERS = [
    camera,
    flower,
    headphone,
    videoTape,
    wings,
    radio,
    rainbow
]

// 현재 화면 크기에 맞는 스티커 생성
const getStickers = () => createStickers(
    window.innerWidth,
    window.innerHeight,
    STICKERS
)

const DesktopEffects = () => {

    const [stickers, setStickers] = useState(getStickers)

    // 브라우저 크기가 변경되면 스티커 재배치
    useEffect(() => {

        const handleResize = () => {
            setStickers(getStickers())
        }

        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
        }

    }, [])

    return (
        <div className="desktop-effects" aria-hidden="true">

            <div className="fx-cloud cloud1" />
            <div className="fx-cloud cloud2" />
            <div className="fx-bubbles" />

            <div className="sticker-layer">

                {stickers.map((sticker) => (
                    <img
                        key={sticker.id}
                        src={sticker.src}
                        className={`sticker v${sticker.variant}`}
                        style={{
                            left: sticker.x,
                            top: sticker.y
                        }}
                        alt=""
                    />
                ))}

            </div>
        </div>
    )
}

export default DesktopEffects