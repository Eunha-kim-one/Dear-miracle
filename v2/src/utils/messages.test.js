import test from 'node:test'
import assert from 'node:assert/strict'
import { getUnreadMessages } from './messages.js'


// 1. 내가 받은 안 읽은 메시지
test('내가 받은 안 읽은 메시지 찾기', () => {

    const messages = [
        {
            senderUid: 'userA',
            receiverUid: 'eunha',
            read: false
        }
    ]

    const result = getUnreadMessages(messages, 'eunha')

    assert.equal(result.length, 1)
})


// 2. 이미 읽은 메시지
test('이미 읽은 메시지는 제외하기', () => {

    const messages = [
        {
            senderUid: 'userA',
            receiverUid: 'eunha',
            read: true
        }
    ]

    const result = getUnreadMessages(messages, 'eunha')

    assert.equal(result.length, 0)
})


// 3. 내가 보낸 메시지
test('내가 보낸 메시지는 제외하기', () => {

    const messages = [
        {
            senderUid: 'eunha',
            receiverUid: 'userA',
            read: false
        }
    ]

    const result = getUnreadMessages(messages, 'eunha')

    assert.equal(result.length, 0)
})


// 4. 다른 사용자가 받은 메시지
test('다른 사용자의 메시지는 제외하기', () => {

    const messages = [
        {
            senderUid: 'userA',
            receiverUid: 'userB',
            read: false
        }
    ]

    const result = getUnreadMessages(messages, 'eunha')

    assert.equal(result.length, 0)
})


// 5. 읽음 정보가 없는 메시지
test('read 필드가 없는 메시지는 제외하기', () => {

    const messages = [
        {
            senderUid: 'userA',
            receiverUid: 'eunha'
        }
    ]

    const result = getUnreadMessages(messages, 'eunha')

    assert.equal(result.length, 0)
})


// 6. 특정 대화 상대의 메시지만 조회
test('선택한 상대의 안 읽은 메시지만 찾기', () => {

    const messages = [
        {
            senderUid: 'userA',
            receiverUid: 'eunha',
            read: false
        },
        {
            senderUid: 'userB',
            receiverUid: 'eunha',
            read: false
        },
        {
            senderUid: 'userA',
            receiverUid: 'eunha',
            read: true
        }
    ]

    const result = getUnreadMessages(
        messages,
        'eunha',
        'userA'
    )

    assert.deepEqual(result, [messages[0]])
})


// 7. 로그인하지 않은 상태
test('현재 사용자 UID가 없으면 빈 배열 반환', () => {

    const messages = [
        {
            senderUid: 'userA',
            read: false
        }
    ]

    const result = getUnreadMessages(messages, undefined)

    assert.deepEqual(result, [])
})


// 8. 메시지가 없는 상태
test('메시지가 없으면 빈 배열 반환', () => {

    const result = getUnreadMessages([], 'eunha')

    assert.deepEqual(result, [])
})