// 스티커 배치 정보 생성
export const createStickers = (
    width,
    height,
    images,
    random = Math.random
) => {

    // 모바일 환경이거나 이미지가 없으면 생성하지 않음
    if (width <= 980 || images.length === 0) {
        return []
    }

    const gapX = 150
    const gapY = 180
    const pad = 24

    const cols = Math.floor((width - pad * 2) / gapX)
    const rows = Math.floor((height - pad * 2) / gapY)

    const stickers = []

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {

            // 약 67% 확률로 스티커 생성
            if (random() > 0.67) continue

            stickers.push({
                id: `${x}-${y}`,
                src: images[Math.floor(random() * images.length)],
                variant: Math.floor(random() * 3) + 1,
                x: pad + x * gapX + random() * 28 - 14,
                y: pad + y * gapY + random() * 36 - 18
            })
        }
    }

    return stickers
}