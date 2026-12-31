import { useState, useCallback, useEffect } from 'react'

const positions = {
    messenger: { x: 150, y: 50 },
    board: { x: 650, y: 100 },
    album: { x: 260, y: 80 }
}

export function useWindows() {
    const [lastPositions, setLastPositions] = useState(positions)
    const [order, setOrder] = useState(() =>
        location.hash === '#messenger' ? ['messenger'] : [])
    const [minimized, setMinimized] = useState([])
    const openWindow = useCallback(name => {
        setOrder(old => old.at(-1) === name ? old : [...old.filter(id => id !== name), name])
        setMinimized(old => old.includes(name) ? old.filter(id => id !== name) : old)
    }, [])

    useEffect(() => {
        if (location.hash === '#messenger') history.replaceState(null, '', location.pathname + location.search)
        const receive = event => {
            if (event.data?.type === 'open-messenger') openWindow('messenger')
        }
        navigator.serviceWorker?.addEventListener('message', receive)
        return () => navigator.serviceWorker?.removeEventListener('message', receive)
    }, [openWindow])

    const active = order.findLast(name => !minimized.includes(name))
    const getWindowProps = name => ({
        initialPosition: lastPositions[name],
        onDragEnd: position => setLastPositions(old => ({ ...old, [name]: position })),
        isActive: active === name,
        minimized: minimized.includes(name),
        zIndex: order.indexOf(name) + 1,
        onActivate: () => openWindow(name),
        onMinimize: () => setMinimized(old => [...old, name]),
        onClose: () => {
            setOrder(old => old.filter(id => id !== name))
            setMinimized(old => old.filter(id => id !== name))
        }
    })

    return {
        openWindows: Object.fromEntries(order.map(id => [id, true])),
        openWindow,
        getWindowProps
    }
}
