import { test, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import { notifyRecipient } from '../functions/notify.js'
import { commitMessageReads } from '../src/services/messageReads.js'
import { readFileSync } from 'node:fs'

import {
    initializeTestEnvironment,
    assertSucceeds,
    assertFails
} from '@firebase/rules-unit-testing'

import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    writeBatch,
    deleteDoc,
    serverTimestamp,
    collection,
    getDocs,
    query,
    where
} from 'firebase/firestore'

let testEnv

// 전체 테스트 시작 전 환경 설정
before(async () => {
    testEnv = await initializeTestEnvironment({
        projectId: 'demo-dear-miracle',

        firestore: {
            host: '127.0.0.1',
            port: 8080,
            rules: readFileSync(
                new URL('../firestore.rules', import.meta.url),
                'utf8'
            )
        }
    })
})

// 테스트용 메시지 객체 생성
const makeMessage = (overrides = {}) => ({
    fromUid: 'userA',
    toUid: 'userB',
    from: '유저A',
    to: '유저B',
    body: '새로운 테스트 메시지',
    postId: '',
    read: false,
    createdAt: serverTimestamp(),
    ...overrides
})

const makePost = (overrides = {}) => ({
    title: '새 게시글',
    content: '테스트 내용',
    author: '유저A',
    authorUid: 'userA',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides
})

// 각 테스트 시작 전 가짜 데이터 준비
beforeEach(async () => {

    // 이전 테스트 데이터 삭제
    await testEnv.clearFirestore()

    // 테스트 데이터 등록 시에만 보안 규칙 우회
    await testEnv.withSecurityRulesDisabled(async (context) => {

        const db = context.firestore()

        // 가짜 사용자 등록
        await setDoc(doc(db, 'users', 'userA'), {
            nickname: '유저A'
        })

        await setDoc(doc(db, 'users', 'userB'), {
            nickname: '유저B'
        })

        await setDoc(doc(db, 'users', 'userC'), {
            nickname: '유저C'
        })

        // 유저A의 게시글 등록
        await setDoc(doc(db, 'posts', 'post1'), {
            title: '테스트 게시글',
            content: '테스트 내용',
            author: '유저A',
            authorUid: 'userA',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        })

        // 유저A가 유저B에게 보낸 메시지
        await setDoc(doc(db, 'messages', 'message1'), {
            fromUid: 'userA',
            toUid: 'userB',
            from: '유저A',
            to: '유저B',
            body: '테스트 메시지',
            postId: '',
            read: false,
            createdAt: serverTimestamp()
        })
    })
})

// 테스트 1: 작성자는 자신의 글을 수정할 수 있다
test('작성자 본인의 게시글 수정 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        updateDoc(doc(db, 'posts', 'post1'), {
            title: '수정한 제목',
            updatedAt: serverTimestamp()
        })
    )
})

// 테스트 2: 다른 사용자의 게시글은 수정할 수 없다
test('타인의 게시글 수정 차단', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertFails(
        updateDoc(doc(db, 'posts', 'post1'), {
            title: '허가받지 않은 수정',
            updatedAt: serverTimestamp()
        })
    )
})

// 테스트 3: 비로그인 사용자는 게시글을 읽을 수 없다
test('비로그인 사용자의 게시글 조회 차단', async () => {

    const db = testEnv
        .unauthenticatedContext()
        .firestore()

    await assertFails(
        getDoc(doc(db, 'posts', 'post1'))
    )
})

test('발신자의 메시지 조회 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        getDoc(doc(db, 'messages', 'message1'))
    )
})

test('수신자의 메시지 조회 허용', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertSucceeds(
        getDoc(doc(db, 'messages', 'message1'))
    )
})

test('제삼자의 개인 메시지 조회 차단', async () => {

    const db = testEnv
        .authenticatedContext('userC')
        .firestore()

    await assertFails(
        getDoc(doc(db, 'messages', 'message1'))
    )
})

test('수신자의 읽음 처리 허용', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertSucceeds(
        updateDoc(doc(db, 'messages', 'message1'), {
            read: true
        })
    )
})

test('수신자가 선택한 쪽지만 한 번에 읽음 처리한다', async () => {
    const alice = testEnv.authenticatedContext('userA').firestore()
    const bob = testEnv.authenticatedContext('userB').firestore()
    await setDoc(doc(alice, 'messages', 'message2'), makeMessage())
    await setDoc(doc(alice, 'messages', 'message3'), makeMessage())

    await assertSucceeds(commitMessageReads(bob, ['message1', 'message2', 'message2']))
    const read = async id => (await getDoc(doc(bob, 'messages', id))).data().read
    assert.equal(await read('message1'), true)
    assert.equal(await read('message2'), true)
    assert.equal(await read('message3'), false)
})

test('쪽지 501개를 읽으면 두 번째 묶음까지 모두 반영된다', async () => {
    const bob = testEnv.authenticatedContext('userB').firestore()
    const ids = Array.from({ length: 500 }, (_, index) => 'bulk-' + index)
    await testEnv.withSecurityRulesDisabled(async context => {
        const db = context.firestore()
        const seed = writeBatch(db)
        for (const id of ids) seed.set(doc(db, 'messages', id), makeMessage())
        await seed.commit()
    })

    await assertSucceeds(commitMessageReads(bob, [...ids, 'message1']))
    const received = await getDocs(query(collection(bob, 'messages'), where('toUid', '==', 'userB')))
    assert.equal(received.size, 501)
    assert.ok(received.docs.every(message => message.data().read === true))
})

test('권한이 없는 쪽지가 섞이면 같은 묶음의 읽음 변경을 모두 거부한다', async () => {
    const bob = testEnv.authenticatedContext('userB').firestore()
    await setDoc(doc(bob, 'messages', 'outgoing'), makeMessage({
        fromUid: 'userB', from: '유저B', toUid: 'userA', to: '유저A'
    }))

    await assertFails(commitMessageReads(bob, ['message1', 'outgoing']))
    const original = await getDoc(doc(bob, 'messages', 'message1'))
    assert.equal(original.data().read, false)
})

test('발신자의 임의 읽음 처리 차단', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertFails(
        updateDoc(doc(db, 'messages', 'message1'), {
            read: true
        })
    )
})

// 정상적인 메시지 생성
test('정상 메시지 전송 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        setDoc(doc(db, 'messages', 'message2'), makeMessage())
    )
})

// 유저C가 유저A인 척 메시지를 전송
test('발신자 UID 위조 차단', async () => {

    const db = testEnv
        .authenticatedContext('userC')
        .firestore()

    await assertFails(
        setDoc(doc(db, 'messages', 'message2'), makeMessage())
    )
})

// 수신자가 읽음 처리와 함께 본문을 수정
test('수신자의 메시지 본문 변조 차단', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertFails(
        updateDoc(doc(db, 'messages', 'message1'), {
            read: true,
            body: '변조한 메시지'
        })
    )
})

// 작성자는 자신의 게시글 삭제 가능
test('본인 게시글 삭제 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        deleteDoc(doc(db, 'posts', 'post1'))
    )
})

// 다른 사용자는 작성자의 게시글 삭제 불가능
test('타인의 게시글 삭제 차단', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertFails(
        deleteDoc(doc(db, 'posts', 'post1'))
    )
})

test('존재하지 않는 연결 게시글 ID 차단', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertFails(
        setDoc(
            doc(db, 'messages', 'message2'),
            makeMessage({
                postId: 'nonexistent-post'
            })
        )
    )
})

test('존재하는 게시글의 연결 메시지 전송 허용', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertSucceeds(
        setDoc(
            doc(db, 'messages', 'message2'),
            makeMessage({
                fromUid: 'userB',
                toUid: 'userA',
                from: '유저B',
                to: '유저A',
                postId: 'post1'
            })
        )
    )
})

test('정상 게시글 작성 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        setDoc(doc(db, 'posts', 'post2'), makePost())
    )
})

const invalidPosts = [
    {
        name: '작성자 UID 위조',
        data: { authorUid: 'userB' }
    },
    {
        name: '작성자 닉네임 위조',
        data: { author: '유저B' }
    },
    {
        name: '허용되지 않은 필드',
        data: { admin: true }
    },
    {
        name: '100자 초과 제목',
        data: { title: 'a'.repeat(101) }
    }
]

for (const { name, data } of invalidPosts) {

    test(`잘못된 게시글 작성 차단 - ${name}`, async () => {

        const db = testEnv
            .authenticatedContext('userA')
            .firestore()

        await assertFails(
            setDoc(
                doc(db, 'posts', 'post2'),
                makePost(data)
            )
        )
    })
}

test('게시글 작성자 UID 변경 차단', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertFails(
        updateDoc(doc(db, 'posts', 'post1'), {
            authorUid: 'userB',
            updatedAt: serverTimestamp()
        })
    )
})

test('프로필 미등록 사용자의 게시글 조회 차단', async () => {

    const db = testEnv
        .authenticatedContext('noProfile')
        .firestore()

    await assertFails(
        getDoc(doc(db, 'posts', 'post1'))
    )
})

const invalidPostIds = [
    { name: '공백', value: ' ' },
    { name: '슬래시 포함', value: 'post1/x' },
    { name: '129자 초과 경계', value: 'a'.repeat(129) },
    { name: '숫자', value: 123 }
]

for (const { name, value } of invalidPostIds) {

    test(`잘못된 연결 게시글 ID 차단 - ${name}`, async () => {

        const db = testEnv
            .authenticatedContext('userA')
            .firestore()

        await assertFails(
            setDoc(
                doc(db, 'messages', 'message2'),
                makeMessage({ postId: value })
            )
        )
    })
}

test('본인 프로필 등록 허용', async () => {

    const db = testEnv
        .authenticatedContext('newUser')
        .firestore()

    await assertSucceeds(
        setDoc(doc(db, 'users', 'newUser'), {
            nickname: '새로운 유저'
        })
    )
})

test('본인 프로필 수정 허용', async () => {

    const db = testEnv
        .authenticatedContext('userA')
        .firestore()

    await assertSucceeds(
        updateDoc(doc(db, 'users', 'userA'), {
            nickname: '새 닉네임'
        })
    )
})

test('타인 프로필 수정 차단', async () => {

    const db = testEnv
        .authenticatedContext('userB')
        .firestore()

    await assertFails(
        updateDoc(doc(db, 'users', 'userA'), {
            nickname: '변조한 이름'
        })
    )
})

test('비로그인 사용자의 프로필 조회 차단', async () => {

    const db = testEnv
        .unauthenticatedContext()
        .firestore()

    await assertFails(
        getDoc(doc(db, 'users', 'userA'))
    )
})

const invalidProfiles = [
    {
        name: '빈 닉네임',
        data: { nickname: '' }
    },
    {
        name: '30자 초과 닉네임',
        data: { nickname: 'a'.repeat(31) }
    },
    {
        name: '관리자 필드 삽입',
        data: { nickname: '유저A', admin: true }
    }
]

for (const { name, data } of invalidProfiles) {

    test(`잘못된 프로필 등록 차단 - ${name}`, async () => {

        const db = testEnv
            .authenticatedContext('newUser')
            .firestore()

        await assertFails(
            setDoc(doc(db, 'users', 'newUser'), data)
        )
    })
}

// 모든 테스트 종료 후 연결 정리
after(async () => {
    await testEnv?.cleanup()
})

// ========================================
// 푸시 알림 기기 등록 보안 테스트
// ========================================

// 실제 FID가 아닌 가짜 테스트용 식별자
const testFid = 'c' + 'a'.repeat(21)
const secondFid = 'd' + 'b'.repeat(21)

// 테스트용 등록 정보 생성
const makePushDevice = (overrides = {}) => ({
    ownerUid: 'userA',
    updatedAt: serverTimestamp(),
    ...overrides
})

// 테스트용 등록 문서 미리 생성
const seedPushDevice = async (ownerUid = 'userA') => {

    await testEnv.withSecurityRulesDisabled(async (context) => {

        await setDoc(
            doc(context.firestore(), 'pushDevices', testFid),
            makePushDevice({ ownerUid })
        )
    })
}

test('본인은 여러 기기를 등록할 수 있다', async () => {

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertSucceeds(
        setDoc(doc(db, 'pushDevices', testFid), makePushDevice())
    )

    await assertSucceeds(
        setDoc(doc(db, 'pushDevices', secondFid), makePushDevice())
    )
})

test('로그인하지 않은 사용자는 기기를 등록할 수 없다', async () => {

    const db = testEnv.unauthenticatedContext().firestore()

    await assertFails(
        setDoc(doc(db, 'pushDevices', testFid), makePushDevice())
    )
})

test('프로필 없는 사용자는 기기를 등록할 수 없다', async () => {

    const db = testEnv.authenticatedContext('unknownUser').firestore()

    await assertFails(
        setDoc(
            doc(db, 'pushDevices', testFid),
            makePushDevice({ ownerUid: 'unknownUser' })
        )
    )
})

test('다른 사용자의 UID로 기기를 등록할 수 없다', async () => {

    const db = testEnv.authenticatedContext('userB').firestore()

    await assertFails(
        setDoc(doc(db, 'pushDevices', testFid), makePushDevice())
    )
})

test('허용하지 않은 필드를 저장할 수 없다', async () => {

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertFails(
        setDoc(
            doc(db, 'pushDevices', testFid),
            makePushDevice({ admin: true })
        )
    )
})

test('잘못된 형식의 기기 식별자는 등록할 수 없다', async () => {

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertFails(
        setDoc(
            doc(db, 'pushDevices', 'invalid fid!'),
            makePushDevice()
        )
    )
})

test('임의로 지정한 갱신 시각은 허용하지 않는다', async () => {

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertFails(
        setDoc(
            doc(db, 'pushDevices', testFid),
            makePushDevice({ updatedAt: new Date(0) })
        )
    )
})

test('본인의 기기 등록 정보를 조회할 수 있다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertSucceeds(
        getDoc(doc(db, 'pushDevices', testFid))
    )
})

test('다른 사용자의 기기 등록 정보를 조회할 수 없다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userB').firestore()

    await assertFails(
        getDoc(doc(db, 'pushDevices', testFid))
    )
})

test('기기 등록 목록을 클라이언트에서 조회할 수 없다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertFails(
        getDocs(collection(db, 'pushDevices'))
    )

    await assertFails(
        getDocs(
            query(
                collection(db, 'pushDevices'),
                where('ownerUid', '==', 'userA')
            )
        )
    )
})

test('본인의 기기 등록 시각을 갱신할 수 있다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertSucceeds(
        updateDoc(doc(db, 'pushDevices', testFid), {
            updatedAt: serverTimestamp()
        })
    )
})

test('기기 등록의 소유자를 변경할 수 없다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertFails(
        updateDoc(doc(db, 'pushDevices', testFid), {
            ownerUid: 'userB',
            updatedAt: serverTimestamp()
        })
    )
})

test('다른 사용자가 등록한 기기를 덮어쓸 수 없다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userB').firestore()

    await assertFails(
        setDoc(
            doc(db, 'pushDevices', testFid),
            makePushDevice({ ownerUid: 'userB' })
        )
    )
})

test('본인의 기기 등록을 삭제할 수 있다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userA').firestore()

    await assertSucceeds(
        deleteDoc(doc(db, 'pushDevices', testFid))
    )
})

test('다른 사용자의 기기 등록을 삭제할 수 없다', async () => {

    await seedPushDevice()

    const db = testEnv.authenticatedContext('userB').firestore()

    await assertFails(
        deleteDoc(doc(db, 'pushDevices', testFid))
    )
})

test('프로필이 없어도 본인의 기존 기기 등록은 삭제할 수 있다', async () => {

    await seedPushDevice('unknownUser')

    const db = testEnv.authenticatedContext('unknownUser').firestore()

    await assertSucceeds(
        deleteDoc(doc(db, 'pushDevices', testFid))
    )
})

test('기기 등록 → 쪽지 생성 → 수신자만 발송 → 등록 해제 후 발송 중단', async () => {
    const alice = testEnv.authenticatedContext('userA').firestore()
    const bob = testEnv.authenticatedContext('userB').firestore()
    await setDoc(doc(alice, 'pushDevices', testFid), makePushDevice())
    const target = doc(bob, 'pushDevices', secondFid)
    await setDoc(target, makePushDevice({ ownerUid: 'userB' }))
    await setDoc(doc(alice, 'messages', 'push-check'), makeMessage())
    const sent = []
    const dispatch = () => testEnv.withSecurityRulesDisabled(async context => {
        const db = context.firestore()
        const data = (await getDoc(doc(db, 'messages', 'push-check'))).data()
        const devices = await getDocs(query(collection(db, 'pushDevices'),
            where('ownerUid', '==', data.toUid)))
        await notifyRecipient(data, devices.docs, payload => sent.push(payload.fid))
    })
    await dispatch()
    assert.deepEqual(sent, [secondFid])
    await deleteDoc(target)
    await dispatch()
    assert.deepEqual(sent, [secondFid])
})
