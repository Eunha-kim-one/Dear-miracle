import { useEffect, useState } from 'react'

function Clock() {
    const [now, setNow] = useState(() => new Date())
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 10000)
        return () => clearInterval(timer)
    }, [])
    return <time>{now.toTimeString().slice(0, 5)}</time>
}

export default function Taskbar({ nickname, onLogout, onReset, onProfile }) {
    return (
        <footer className="taskbar">
            <button className="profile-name" onClick={onProfile} title="닉네임 변경">{nickname}</button>
            <button onClick={onLogout}>로그아웃</button>
            <button onClick={onReset}>기본 배경</button>
            <Clock />
        </footer>
    )
}
