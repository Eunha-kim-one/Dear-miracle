// 화면 밖으로 사라진 창을 기본 위치로 복구하는 공통 함수
export const restoreWindowIfOutside = (
    titlebarRef,
    setPosition,
    initialPosition
) => {
    // 제목 표시줄이 존재하지 않으면 종료
    if (titlebarRef.current === null) {
        return
    }

    // 실제 제목 표시줄의 위치와 크기 확인
    const rect = titlebarRef.current.getBoundingClientRect()

    // 화면 밖으로 벗어났는지 검사
    const isOutside =
        rect.right <= 0 ||
        rect.left >= window.innerWidth ||
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight

    // 화면 밖이라면 기본 위치로 복구
    if (isOutside) {
        setPosition(initialPosition)
    }
}