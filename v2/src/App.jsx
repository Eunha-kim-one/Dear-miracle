import { useState, useRef, useEffect } from 'react'
import Messenger from './components/messenger/Messenger.jsx'
import Board from './components/board/Board.jsx'
import DesktopIcon from './components/desktop/DesktopIcon.jsx'
import { restoreWindowIfOutside } from './utils/window.js'
import { watchUsers } from './services/users.js'
import { watchPosts } from './services/posts.js'
import { watchMessages } from './services/messages.js'
import { useAuthProfile } from './hooks/useAuthProfile.js'
import './App.css'

// 각 창의 기본 위치를 한곳에서 관리
// 창을 복구할 때도 이 좌표를 재사용
const initialPositions = {
  messenger: { x: 150, y: 50 },
  board: { x: 650, y: 100 }
}



function App() {

  // 인증 및 프로필 관리 기능을 커스텀 훅에서 가져옴
  const {
    authUser,
    authReady,
    profile,
    profileReady,
    profileError,
    nickname,
    setNickname,
    nicknameError,
    handleLogin,
    handleLogout,
    handleSaveNickname

  } = useAuthProfile()

  // 실제 메신저 제목 표시줄을 참조하기 위한 상자
  const messengerTitlebarRef = useRef(null)

  // 실제 게시판 제목 표시줄을 참조하기 위한 상자
  const boardTitlebarRef = useRef(null)

  const [isOpen, setIsOpen] = useState(false)
  const [isBoardOpen, setIsBoardOpen] = useState(false)


  // 메신저의 현재 위치를 관리
  const [messengerPosition, setMessengerPosition] =
    useState(initialPositions.messenger)

  // 게시판의 현재 위치를 관리
  const [boardPosition, setBoardPosition] =
    useState(initialPositions.board)

  // 현재 가장 앞으로 표시할 창의 이름을 저장
  // 처음에는 활성화된 창이 없는 상태
  const [activeWindow, setActiveWindow] = useState(null)

  // Firestore에서 가져온 실제 사용자 목록
  const [users, setUsers] = useState([])

  // 실제 메시지가 저장될 공간
  const [messages, setMessages] = useState([])

  // 메시지 조회 오류 관리
  const [messagesError, setMessagesError] = useState('')

  // Firestore에서 가져온 게시글 목록
  const [posts, setPosts] = useState([])

  // 게시글 조회 오류 관리
  const [postsError, setPostsError] = useState('')

  // 현재 로그인한 사용자 UID
  const authUid = authUser?.uid

  // 로그인 계정이 변경되면 기존 데이터 초기화
  useEffect(() => {

    setPosts([])
    setUsers([])
    setMessages([])

    setPostsError('')
    setMessagesError('')

    // 열려 있는 창 초기화
    setIsOpen(false)
    setIsBoardOpen(false)
    setActiveWindow(null)

  }, [authUid])

  // 로그인 및 프로필 등록이 완료되면 게시글 감시
  useEffect(() => {

    if (!authUser || !profile) {
      return
    }

    const unsubscribe = watchPosts(
      (data) => {
        setPosts(data)
        setPostsError('')
      },
      (error) => {
        console.error('게시글 조회 실패:', error.code)
        setPosts([])
        setPostsError('게시글을 가져오지 못했습니다.')
      }
    )

    // 게시글 감시 종료
    return unsubscribe

  }, [authUser, profile])


  // 로그인 및 프로필 등록이 완료되면 사용자 목록 감시
  useEffect(() => {

    if (!authUser || !profile) {
      return
    }

    const unsubscribe = watchUsers(
      (data) => {

        // 전체 사용자 중 나 자신을 제외한 사용자만 저장
        setUsers(
          data.filter((user) => user.uid !== authUser.uid)
        )
      },
      (error) => {
        console.error('사용자 조회 실패:', error.code)
        setUsers([])
      }
    )

    // 사용자 목록 감시 종료
    return unsubscribe

  }, [authUser, profile])

  // 로그인 및 프로필 등록이 완료되면 메시지 감시
  useEffect(() => {

    if (!authUser || !profile) {
      return
    }

    const unsubscribe = watchMessages(
      authUser.uid,
      (data) => {
        setMessages(data)
        setMessagesError('')
      },
      (error) => {
        console.error('메시지 조회 실패:', error.code)
        setMessages([])
        setMessagesError('메시지를 가져오지 못했습니다.')
      }
    )

    // 로그아웃하거나 계정이 변경되면 감시 종료
    return unsubscribe

  }, [authUser, profile])

  // Firebase가 로그인 상태를 확인하는 동안
  if (!authReady) {
    return <p>사용자 확인 중...</p>
  }

  // 로그인하지 않은 사용자에게는 로그인 화면만 표시
  if (!authUser) {
    return (
      <div>
        <h1>Dear Miracle</h1>
        <button onClick={handleLogin}>
          Google 로그인
        </button>
      </div>
    )
  }

  // 사용자 정보 조회 중
  if (!profileReady) {
    return <p>프로필 확인 중...</p>
  }

  // 조회 실패
  if (profileError) {
    return (
      <div>
        <p>{profileError}</p>
        <button onClick={handleLogout}>로그아웃</button>
      </div>
    )
  }

  // 닉네임을 아직 등록하지 않은 사용자
  if (!profile) {
    return (
      <div>
        <h2>닉네임 등록</h2>

        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="사용할 닉네임"
          maxLength={30}
        />

        <button onClick={handleSaveNickname}>
          등록
        </button>

        <p>{nicknameError}</p>

        <button onClick={handleLogout}>로그아웃</button>
      </div>
    )
  }

  return (
    <>
      {/* 바탕화면 아이콘들을 모아서 배치하는 영역 */}
      <div className="desktop-icons">

        <button onClick={handleLogout}>
          로그아웃
        </button>

        <DesktopIcon
          label="메신저"
          symbol="✉️"
          onOpen={() => {
            // 메신저 창을 열기
            setIsOpen(true)

            // 메신저 창을 가장 앞으로 가져오기
            setActiveWindow('messenger')

            // 공통 창 복구 함수 호출
            restoreWindowIfOutside(
              messengerTitlebarRef,
              setMessengerPosition,
              initialPositions.messenger
            )
          }}
        />

        <DesktopIcon
          label="게시판"
          symbol="📋"
          onOpen={() => {
            // 게시판 창을 열기
            setIsBoardOpen(true)

            // 게시판 창을 가장 앞으로 가져오기
            setActiveWindow('board')

            // 공통 창 복구 함수 호출
            restoreWindowIfOutside(
              boardTitlebarRef,
              setBoardPosition,
              initialPositions.board
            )
          }}
        />
      </div>

      {/* 실제로 열려 있는 창들을 표시하는 영역 */}
      <div className="desktop-windows">
        {isOpen && (

          <Messenger
            onClose={() => setIsOpen(false)}
            messages={messages}

            messagesError={messagesError}

            currentUser={profile.nickname}
            currentUserUid={authUser.uid}
            users={users}

            titlebarRef={messengerTitlebarRef}

            // 현재 창의 위치
            position={messengerPosition}

            // 창의 위치를 변경할 수 있는 함수
            setPosition={setMessengerPosition}

            zIndex={activeWindow === 'messenger' ? 2 : 1}
            onActivate={() => setActiveWindow('messenger')}
          />
        )}

        {isBoardOpen && (
          <Board
            titlebarRef={boardTitlebarRef}
            onClose={() => setIsBoardOpen(false)}
            zIndex={activeWindow === 'board' ? 2 : 1}
            onActivate={() => setActiveWindow('board')}
            position={boardPosition}
            setPosition={setBoardPosition}

            posts={posts}

            currentUser={profile.nickname}
            currentUserUid={authUser.uid}
            postsError={postsError}
          />
        )}
      </div>
    </>
  )
}

export default App