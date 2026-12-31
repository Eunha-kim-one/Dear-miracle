// 창이 바탕화면의 메뉴와 작업 표시줄을 가리지 않도록 제한한다.
export function fitWindow(position, width, height, screenWidth, screenHeight) {
    const left = screenWidth > 768 ? 106 : 0
    return {
        x: Math.max(left, Math.min(position.x, screenWidth - width - 10)),
        y: Math.max(6, Math.min(position.y, screenHeight - height - 52))
    }
}
