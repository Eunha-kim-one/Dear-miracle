import { useLayoutEffect, useRef, useState } from 'react'
import { fitWindow } from '../../utils/window.js'
import './WindowFrame.css'

export default function WindowFrame({
    title, onClose, children, zIndex, onActivate, initialPosition,
    minimized, onMinimize, onDragEnd, isActive, className = ''
}) {
    const frame = useRef(null)
    const drag = useRef(null)
    const [position, setPosition] = useState(initialPosition)
    const [maximized, setMaximized] = useState(false)

    useLayoutEffect(() => {
        if (maximized || minimized) return
        const node = frame.current
        const fit = () => {
            if (window.innerWidth <= 768) return
            const { offsetWidth: width, offsetHeight: height } = node
            setPosition(old => {
                const next = fitWindow(old, width, height, window.innerWidth, window.innerHeight)
                return next.x === old.x && next.y === old.y ? old : next
            })
        }
        fit()
        const observer = new ResizeObserver(fit)
        observer.observe(node)
        window.addEventListener('resize', fit)
        return () => {
            observer.disconnect()
            window.removeEventListener('resize', fit)
        }
    }, [maximized, minimized])

    const start = event => {
        if (maximized || window.innerWidth <= 768 || event.button !== 0 ||
            event.target.closest('button')) return
        drag.current = { x: event.clientX - position.x, y: event.clientY - position.y }
        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const move = event => {
        if (!drag.current) return
        const node = frame.current
        setPosition(fitWindow({
            x: event.clientX - drag.current.x,
            y: event.clientY - drag.current.y
        }, node.offsetWidth, node.offsetHeight, window.innerWidth, window.innerHeight))
    }

    return (
        <section ref={frame} aria-label={title} hidden={minimized}
            className={`window-frame ${className} ${maximized ? 'maximized' : ''} ${isActive ? 'active' : ''}`}
            onPointerDown={onActivate} onFocus={onActivate}
            style={{ left: position.x, top: position.y, zIndex }}>
            <div className="titlebar" onPointerDown={start} onPointerMove={move}
                onLostPointerCapture={() => {
                    if (drag.current) onDragEnd(position)
                    drag.current = null
                }}>
                <div className="title-left">
                    <div className="dot" />
                    <h2 className="title">{title}</h2>
                </div>
                <div className="title-btns">
                    <button className="btn" onClick={onMinimize} aria-label="최소화">−</button>
                    <button className="btn maximize" onClick={() => setMaximized(!maximized)}
                        aria-label={maximized ? '이전 크기로' : '최대화'}>{maximized ? '❐' : '□'}</button>
                    <button className="btn close" onClick={onClose} aria-label="창 닫기">×</button>
                </div>
            </div>
            <div className="window-content">{children}</div>
        </section>
    )
}
