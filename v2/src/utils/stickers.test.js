import test from 'node:test'
import assert from 'node:assert/strict'
import { createStickers } from './stickers.js'

const images = ['camera.png', 'flower.png']

test('모바일 화면에서는 스티커 생성하지 않기', () => {

    const result = createStickers(980, 800, images)

    assert.deepEqual(result, [])
})

test('이미지가 없으면 스티커 생성하지 않기', () => {

    const result = createStickers(1248, 768, [])

    assert.deepEqual(result, [])
})

test('화면 크기에 맞게 스티커 생성하기', () => {

    const result = createStickers(
        1248,
        768,
        images,
        () => 0.5
    )

    assert.equal(result.length, 32)
})

test('스티커 이미지와 위치 및 애니메이션 확인', () => {

    const result = createStickers(
        1248,
        768,
        images,
        () => 0.5
    )

    assert.deepEqual(result[0], {
        id: '0-0',
        src: 'flower.png',
        variant: 2,
        x: 24,
        y: 24
    })
})

test('생성 확률을 초과하면 스티커 건너뛰기', () => {

    const result = createStickers(
        1248,
        768,
        images,
        () => 0.9
    )

    assert.deepEqual(result, [])
})