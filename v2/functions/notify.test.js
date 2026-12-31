import test from 'node:test'
import assert from 'node:assert/strict'
import { notifyRecipient } from './notify.js'

const message = { fromUid: 'alice', toUid: 'bob', body: 'private', read: false }
const device = (id, ownerUid = 'bob', remove = assert.fail) => ({
    id, data: () => ({ ownerUid }), updateTime: 42, ref: { delete: remove }
})

test('수신자의 모든 기기에만 본문 없는 푸시 발송', async () => {
    const payloads = []
    const result = await notifyRecipient(message,
        [device('one'), device('other', 'alice'), device('two')],
        async payload => payloads.push(payload))
    assert.equal(result.sent, 2)
    assert.deepEqual(payloads.map(item => item.fid), ['one', 'two'])
    assert.deepEqual(payloads[0].data, { type: 'new-message', ownerUid: 'bob' })
    assert.equal(payloads[0].notification, undefined)
    assert.equal(JSON.stringify(payloads).includes('private'), false)
})

test('이미 읽은 메시지, 수신자 누락, 자신에게 보낸 메시지는 무시', async () => {
    for (const data of [{ read: true }, { toUid: '' }, { fromUid: 'bob' }]) {
        const result = await notifyRecipient({ ...message, ...data }, [device('one')], assert.fail)
        assert.deepEqual(result, { sent: 0, expired: 0, failed: 0 })
    }
})

test('만료된 FID만 조건부 삭제하고 일시적 오류가 다른 기기 발송을 막지 않음', async () => {
    const removals = []
    const devices = ['old', 'busy', 'ok'].map(id =>
        device(id, 'bob', condition => removals.push([id, condition])))
    const result = await notifyRecipient(message, devices, async ({ fid }) => {
        if (fid === 'old') throw { code: 'messaging/installation-id-not-registered' }
        if (fid === 'busy') throw { code: 'messaging/unavailable' }
    })
    assert.deepEqual(removals, [['old', { lastUpdateTime: 42 }]])
    assert.deepEqual(result, { sent: 1, expired: 1, failed: 1 })
})
