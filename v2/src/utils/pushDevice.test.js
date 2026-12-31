import test from 'node:test'
import assert from 'node:assert/strict'
import { acceptsMessage, saveDevice, readDevice, showMessageNotification } from './pushDevice.js'

test('기기 등록이 유효하고 수신 계정이 일치할 때만 알림 표시', () => {
    const device = { enabled: true, ownerUid: 'alice' }
    const data = { type: 'new-message', ownerUid: 'alice' }
    assert.equal(acceptsMessage(device, data), true)
    assert.equal(acceptsMessage(null, data), false)
    assert.equal(acceptsMessage({ ...device, enabled: false }, data), false)
    assert.equal(acceptsMessage({ ...device, ownerUid: 'bob' }, data), false)
    assert.equal(acceptsMessage(device, { ownerUid: 'alice' }), false)
})

test('서비스 워커는 등록된 계정에만 알림을 띄우고 해제 후에는 표시하지 않는다', async t => {
    const entries = new Map()
    const original = globalThis.caches
    t.after(() => {
        if (original) globalThis.caches = original
        else delete globalThis.caches
    })
    globalThis.caches = { open: async () => ({
        put: (key, value) => entries.set(key, value),
        match: key => entries.get(key)?.clone(),
        delete: key => entries.delete(key)
    }) }
    const shown = []
    const registration = { showNotification: (title, options) => shown.push({title, options}) }
    const payload = { type: 'new-message', ownerUid: 'alice', body: 'private text' }
    const device = { ownerUid: 'alice', fid: 'one', enabled: true }
    await saveDevice(device)
    await showMessageNotification(registration, { ...payload, ownerUid: 'bob' })
    assert.equal(shown.length, 0)
    await showMessageNotification(registration, payload)
    assert.equal(shown.length, 1)
    assert.equal(shown[0].options.tag, 'dear-miracle-dm')
    assert.equal(JSON.stringify(shown).includes('private text'), false)
    await saveDevice({ ...device, enabled: false })
    await showMessageNotification(registration, payload)
    await saveDevice(null)
    assert.equal(await readDevice(), null)
    await showMessageNotification(registration, payload)
    assert.equal(shown.length, 1)
})
