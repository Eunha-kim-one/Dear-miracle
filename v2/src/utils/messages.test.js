import test from 'node:test'
import assert from 'node:assert/strict'
import {
    createIncomingListener,
    getUnreadMessages,
    getConversationLists
} from './messages.js'

test('처음 불러온 기록과 읽음 변경은 제외하고 새로운 수신 묶음에 한 번만 알림', () => {
    let count = 0
    const listen = createIncomingListener(() => count++)
    const change = (type, read) => ({ type, doc: { data: () => ({ read }) } })
    const receive = (fromCache, ...changes) =>
        listen({ metadata: { fromCache }, docChanges: () => changes })
    const incoming = change('added', false)
    receive(true, incoming)
    receive(false, incoming)
    receive(false, change('modified', true), change('added', true))
    assert.equal(count, 0)
    receive(false, incoming, incoming)
    assert.equal(count, 1)
})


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

// 대화 목록 검사용 가짜 사용자
const sampleUsers = [
    { uid: 'userA', nickname: '유저A' },
    { uid: 'userB', nickname: '유저B' },
    { uid: 'userC', nickname: '유저C' }
]

// Firestore Timestamp 대신 사용할 가짜 시간 객체
const time = (value) => ({
    toMillis: () => value
})

// 대화 목록 검사용 가짜 메시지
const sampleMessages = [
    {
        senderUid: 'eunha',
        receiverUid: 'userA',
        text: '반가워요!',
        read: false,
        createdAt: time(300)
    },
    {
        senderUid: 'userA',
        receiverUid: 'eunha',
        text: '안녕하세요!',
        read: false,
        createdAt: time(100)
    },
    {
        senderUid: 'userB',
        receiverUid: 'eunha',
        text: '잘 지내세요?',
        read: false,
        createdAt: time(200)
    },
    {
        senderUid: 'userA',
        receiverUid: 'eunha',
        text: '오랜만이에요!',
        read: true,
        createdAt: time(250)
    }
]


// 9. 같은 상대와 주고받은 메시지 묶기
test('같은 상대의 송수신 메시지를 하나의 대화로 묶기', () => {

    const result = getConversationLists(
        sampleMessages,
        sampleUsers,
        'eunha'
    )

    assert.equal(result.recentConversations.length, 2)
})


// 10. 최근 대화순 정렬
test('최근 대화부터 정렬하기', () => {

    const result = getConversationLists(
        sampleMessages,
        sampleUsers,
        'eunha'
    )

    const order = result.recentConversations.map(
        (conversation) => conversation.uid
    )

    assert.deepEqual(order, ['userA', 'userB'])
})


// 11. 가장 최근 메시지 찾기
test('마지막 메시지와 발신 방향 확인', () => {

    const result = getConversationLists(
        sampleMessages,
        sampleUsers,
        'eunha'
    )

    const conversation = result.recentConversations[0]

    assert.equal(conversation.lastMessage, '반가워요!')
    assert.equal(conversation.lastMessageIsMine, true)
})


// 12. 상대별 안 읽은 메시지 계산
test('대화 상대별 안 읽은 메시지 개수 확인', () => {

    const result = getConversationLists(
        sampleMessages,
        sampleUsers,
        'eunha'
    )

    const counts = result.recentConversations.map(
        (conversation) => conversation.unreadCount
    )

    assert.deepEqual(counts, [1, 1])
})


// 13. 대화하지 않은 사용자 구분
test('대화 기록이 없는 사용자는 별도 목록에 표시', () => {

    const result = getConversationLists(
        sampleMessages,
        sampleUsers,
        'eunha'
    )

    assert.deepEqual(
        result.otherUsers,
        [sampleUsers[2]]
    )
})


// 14. 메시지가 하나도 없는 상태
test('메시지가 없으면 모든 사용자를 별도 목록에 표시', () => {

    const result = getConversationLists(
        [],
        sampleUsers,
        'eunha'
    )

    assert.deepEqual(result.recentConversations, [])
    assert.deepEqual(result.otherUsers, sampleUsers)
})


// 15. 현재 사용자 목록에 없는 대화 상대
test('사용자 목록에 없어도 기존 대화 기록은 유지', () => {

    const result = getConversationLists(
        [
            {
                senderUid: 'userD',
                receiverUid: 'eunha',
                sender: '탈퇴한 유저',
                text: '안녕하세요',
                read: false
            }
        ],
        sampleUsers,
        'eunha'
    )

    assert.equal(
        result.recentConversations[0].nickname,
        '탈퇴한 유저'
    )

    assert.equal(
        result.recentConversations[0].isAvailable,
        false
    )
})


// 16. 나와 관련 없는 메시지 제외
test('다른 사용자끼리 주고받은 메시지는 제외', () => {

    const result = getConversationLists(
        [
            {
                senderUid: 'userA',
                receiverUid: 'userB',
                text: '안녕하세요',
                read: false
            }
        ],
        sampleUsers,
        'eunha'
    )

    assert.deepEqual(result.recentConversations, [])
})
