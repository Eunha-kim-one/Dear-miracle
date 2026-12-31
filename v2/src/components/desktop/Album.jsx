import { useState } from 'react'
import WindowFrame from '../common/WindowFrame.jsx'
import './Album.css'

const fileNumbers = ['002', '006', '003', '004', '005', '007', '008', '009', '010']

export default function Album({ photos, onWallpaper, ...windowProps }) {
    const [index, setIndex] = useState(0)
    const photo = photos[index]
    const step = amount => setIndex(old => (old + amount + photos.length) % photos.length)
    return (
        <WindowFrame {...windowProps} title="사진첩" className="album-frame">
            <div className="album">
                <img className="album-preview" src={photo.url} alt={`사진 ${index + 1}`} />
                <div className="album-controls">
                    <button aria-label="이전 사진" onClick={() => step(-1)}>◀</button>
                    <span aria-live="polite">0722_1029_{fileNumbers[index]}.mp4</span>
                    <button aria-label="다음 사진" onClick={() => step(1)}>▶</button>
                </div>
                <div className="album-thumbs">
                    {photos.map((item, i) => (
                        <button key={item.id} aria-pressed={index === i}
                            aria-label={`사진 ${i + 1} 선택`} onClick={() => setIndex(i)}>
                            <img src={item.url} alt="" />
                        </button>
                    ))}
                </div>
                <div className="album-controls">
                    <button onClick={() => onWallpaper(photo.id)}>배경으로 설정</button>
                    <a href="https://www.youtube.com/playlist?list=PLUE3Cb-ZSnOeLPneQRPY76iI9h9NCQMp6"
                        target="_blank" rel="noopener noreferrer">재생목록 열기 ↗</a>
                </div>
            </div>
        </WindowFrame>
    )
}
