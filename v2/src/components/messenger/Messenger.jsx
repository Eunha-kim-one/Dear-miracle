import WindowFrame from '../common/WindowFrame.jsx'
import { useState, useEffect, useMemo } from 'react'
import MessageBubble from './MessageBubble.jsx'
import ConversationList from './ConversationList.jsx'
import MessageInput from './MessageInput.jsx'
import { sendMessage, markMessagesRead } from '../../services/messages.js'
import {
    getUnreadMessages,
    getConversationLists
} from '../../utils/messages.js'
import './Messenger.css'


const Messenger = ({
    onClose,
    messages,
    messagesError,
    currentUser,
    currentUserUid,
    users,
    zIndex,
    isActive,
    onActivate,
    position,
    setPosition,
    titlebarRef,
    conversationTarget,
    onSelectConversation,
    posts,
    onClearPostLink,
    onOpenLinkedPost
}) => {

    // 부모에게 전달받은 대화 상대 UID
    const selectedUserUid = conversationTarget?.uid ?? null

    // 현재 연결된 게시글 정보
    const linkedPost = posts.find(
        (post) => post.id === conversationTarget?.postId
    )

    // 메시지 전송 오류 관리
    const [sendError, setSendError] = useState('')

    // 선택한 UID와 일치하는 사용자 정보 찾기
    const selectedUser = users.find(
        (user) => user.uid === selectedUserUid
    )

    // 최근 대화 및 다른 사용자 목록 계산
    const {
        recentConversations,
        otherUsers
    } = useMemo(() =>
        getConversationLists(
            messages,
            users,
            currentUserUid
        ),
        [messages, users, currentUserUid]
    )

    // 사용자 목록에 없는 기존 대화 상대 정보
    const selectedConversation = recentConversations.find(
        (conversation) =>
            conversation.uid === selectedUserUid
    )

    // 선택한 상대와 주고받은 메시지만 추출
    const filteredMessages = messages.filter((message) => (

        (message.senderUid === currentUserUid &&
            message.receiverUid === selectedUserUid)

        ||

        (message.senderUid === selectedUserUid &&
            message.receiverUid === currentUserUid)
    ))

    // 현재 열람 중인 대화의 메시지를 읽음 처리
    useEffect(() => {

        // 대화 상대가 없거나 메신저가 뒤에 있다면 종료
        if (!selectedUserUid || !isActive) return

        const handleReadMessages = () => {

            // 브라우저 탭이 보이지 않으면 읽음 처리하지 않음
            if (document.visibilityState !== 'visible') return

            // 선택한 상대에게 받은 안 읽은 메시지만 찾기
            const unreadMessageIds = getUnreadMessages(
                messages,
                currentUserUid,
                selectedUserUid
            ).map((message) => message.id)

            if (unreadMessageIds.length === 0) return

            // 읽음 상태 변경 요청
            markMessagesRead(unreadMessageIds)
                .catch((error) => {
                    console.error('읽음 처리 실패:', error.code)
                })
        }

        handleReadMessages()

        // 다른 브라우저 탭에서 돌아올 때도 읽음 처리
        document.addEventListener(
            'visibilitychange',
            handleReadMessages
        )

        return () => {
            document.removeEventListener(
                'visibilitychange',
                handleReadMessages
            )
        }

    }, [messages, selectedUserUid, currentUserUid, isActive])

    // 실제 메시지 전송 함수
    const handleSend = async (text) => {

        const cleanText = text.trim()

        // 대화 상대가 없거나 내용이 비어 있으면 종료
        if (!selectedUser || !cleanText) {
            return false
        }

        setSendError('')

        try {

            // messages.js의 저장 함수 호출
            await sendMessage({
                senderUid: currentUserUid,
                receiverUid: selectedUser.uid,
                sender: currentUser,
                receiver: selectedUser.nickname,
                text: cleanText,
                postId: conversationTarget?.postId ?? ''
            })

            // 전송 성공 후 게시글 연결만 해제
            if (conversationTarget?.postId) {
                onClearPostLink(conversationTarget)
            }

            // 전송 성공
            return true

        } catch (error) {

            console.error('메시지 전송 실패:', error.code)
            setSendError('메시지 전송에 실패했습니다.')

            return false
        }
    }

    return (
        <WindowFrame
            title="메신저"
            className="messenger-frame"
            onClose={onClose}
            zIndex={zIndex}
            onActivate={onActivate}
            position={position}
            setPosition={setPosition}
            titlebarRef={titlebarRef}
        >

            <div className="messenger-ui">

                {/* 왼쪽: 대화 목록 */}
                <div className="messenger-conversations">

                    <ConversationList
                        recentConversations={recentConversations}
                        otherUsers={otherUsers}
                        selectedUserUid={selectedUserUid}
                        onSelect={onSelectConversation}
                    />

                </div>

                {/* 오른쪽: 대화창 */}
                <div className="messenger-chat">

                    <div className="messenger-header">
                        {selectedUser?.nickname ??
                            selectedConversation?.nickname ??
                            '대화를 선택하세요'}
                    </div>

                    {messagesError && (
                        <p className="messenger-error">
                            {messagesError}
                        </p>
                    )}

                    <div className="messenger-chat-log">

                        {filteredMessages.map((message) => {

                            const post = message.postId
                                ? posts.find((item) =>
                                    item.id === message.postId
                                )
                                : null

                            return (
                                <MessageBubble
                                    key={message.id}
                                    sender={message.sender}
                                    text={message.text}
                                    isMine={
                                        message.senderUid === currentUserUid
                                    }
                                    linkedPostTitle={
                                        message.postId
                                            ? post?.title ??
                                            '현재 목록에 없는 게시글'
                                            : null
                                    }
                                    onOpenPost={
                                        post
                                            ? () => onOpenLinkedPost(post.id)
                                            : undefined
                                    }
                                />
                            )
                        })}

                    </div>

                    {/* 연결 게시글 표시 */}
                    {conversationTarget?.postId && (
                        <div className="messenger-post-link">

                            <p>
                                연결 게시글: {
                                    linkedPost?.title ??
                                    '현재 목록에 없는 게시글'
                                }
                            </p>

                            <button
                                onClick={() =>
                                    onClearPostLink(conversationTarget)
                                }
                            >
                                연결 취소
                            </button>

                        </div>
                    )}

                    <MessageInput
                        onSend={handleSend}
                        disabled={!selectedUser}
                    />

                    {sendError && (
                        <p className="messenger-error">
                            {sendError}
                        </p>
                    )}

                </div>
            </div>
        </WindowFrame>
    )
}

export default Messenger