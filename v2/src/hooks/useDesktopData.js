import { useState, useEffect } from 'react'
import { watchUsers } from '../services/users.js'
import { watchPosts } from '../services/posts.js'
import { watchMessages } from '../services/messages.js'
import { getUnreadMessages } from '../utils/messages.js'

// 바탕화면에서 사용하는 실시간 데이터 관리
export const useDesktopData = (uid, enabled) => {

    // 데이터 관련 State
    const [users, setUsers] = useState([])
    const [posts, setPosts] = useState([])
    const [messages, setMessages] = useState([])

    // 오류 관련 State
    const [postsError, setPostsError] = useState('')
    const [messagesError, setMessagesError] = useState('')

    useEffect(() => {

        // 계정 또는 구독 상태가 변경되면 초기화
        setUsers([])
        setPosts([])
        setMessages([])
        setPostsError('')
        setMessagesError('')

        // 로그인 및 프로필 등록 여부 확인
        if (!uid || !enabled) return

        let active = true

        // 사용자 목록 감시
        const unsubscribeUsers = watchUsers(
            (data) => {
                if (!active) return

                setUsers(
                    data.filter((user) => user.uid !== uid)
                )
            },
            (error) => {
                if (!active) return

                console.error('사용자 조회 실패:', error.code)
                setUsers([])
            }
        )

        // 게시글 목록 감시
        const unsubscribePosts = watchPosts(
            (data) => {
                if (!active) return

                setPosts(data)
                setPostsError('')
            },
            (error) => {
                if (!active) return

                console.error('게시글 조회 실패:', error.code)
                setPosts([])
                setPostsError('게시글을 가져오지 못했습니다.')
            }
        )

        // 메시지 감시
        const unsubscribeMessages = watchMessages(
            uid,
            (data) => {
                if (!active) return

                setMessages(data)
                setMessagesError('')
            },
            (error) => {
                if (!active) return

                console.error('메시지 조회 실패:', error.code)
                setMessages([])
                setMessagesError('메시지를 가져오지 못했습니다.')
            }
        )

        // 계정 변경 또는 로그아웃 시 모든 감시 종료
        return () => {

            active = false

            unsubscribeUsers()
            unsubscribePosts()
            unsubscribeMessages()
        }

    }, [uid, enabled])

    // 전체 안 읽은 메시지 개수
    const unreadCount = getUnreadMessages(messages, uid).length

    // App에서 사용할 데이터 반환
    return {
        users,
        posts,
        messages,
        postsError,
        messagesError,
        unreadCount
    }
}