import React from 'react'
import './DesktopIcon.css'

// icon: 이미지 파일 경로
// symbol: 이미지가 없을 때 대신 표시할 이모지
// label: 아이콘 이름
// onOpen: 클릭 시 창을 여는 함수
const DesktopIcon = ({ label, icon, symbol, onOpen }) => {
    return (

        <button className="desktop-icon" onClick={onOpen}>

            {/* 이미지가 있으면 이미지, 없으면 이모지 표시 */}
            {icon ? (
                <img src={icon} alt="" />
            ) : (
                <span className="icon-symbol" aria-hidden="true">
                    {symbol}
                </span>
            )}

            <span>{label}</span>

        </button>


    )
}

export default DesktopIcon