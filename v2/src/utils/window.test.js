import test from 'node:test'
import assert from 'node:assert/strict'
import { fitWindow } from './window.js'

test('좁은 화면에서 창 위치를 보정해 메뉴와 작업 표시줄 영역을 남긴다', () => {
    assert.deepEqual(fitWindow({ x: 650, y: 100 }, 420, 500, 800, 600), { x: 370, y: 48 })
    assert.deepEqual(fitWindow({ x: -200, y: -30 }, 420, 300, 900, 600), { x: 106, y: 6 })
})

test('열려 있는 창이 이미 화면 안에 있으면 위치를 유지한다', () => {
    assert.deepEqual(fitWindow({ x: 150, y: 50 }, 760, 480, 1280, 720), { x: 150, y: 50 })
})
