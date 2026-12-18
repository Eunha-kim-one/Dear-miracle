
import Messenger from './components/messenger/Messenger.jsx'
import Board from './components/board/Board.jsx'
import DesktopIcon from './components/desktop/DesktopIcon.jsx'
import { useWindows } from './hooks/useWindows.js'
import { useDesktopData } from './hooks/useDesktopData.js'
import { useAuthProfile } from './hooks/useAuthProfile.js'
import { useState } from 'react'
import './App.css'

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

  // 창 관리 기능을 커스텀 훅에서 가져옴
  const {
    openWindows,
    openWindow,
    getWindowProps
  } = useWindows(authUser?.uid)

  // 바탕화면에 필요한 실시간 데이터 가져오기
  const {
    users,
    posts,
    messages,
    postsError,
    messagesError,
    unreadCount
  } = useDesktopData(authUser?.uid, Boolean(profile))

  // 현재 선택한 대화 상대 및 연결 게시글
  const [conversationTarget, setConversationTarget] = useState(null)

  // 현재 로그인한 계정의 선택 정보만 사용
  const selectedConversation =
    conversationTarget?.ownerUid === authUser?.uid
      ? conversationTarget
      : null

  // 대화 상대 선택
  const handleSelectConversation = (uid, postId = '') => {

    if (!authUser || !uid) return

    setConversationTarget({
      ownerUid: authUser.uid,
      uid: uid,
      postId: postId
    })
  }

  // 메신저 열기
  const handleOpenMessenger = () => {

    // 닫혀 있던 창을 새로 열면 대화 선택 초기화
    if (!openWindows.messenger) {
      setConversationTarget(null)
    }

    openWindow('messenger')
  }

  // 메신저 닫기
  const handleCloseMessenger = () => {

    setConversationTarget(null)

    getWindowProps('messenger').onClose()
  }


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
      {/* 바탕화면 아이콘 영역 */}
      <div className="desktop-icons">

        <button onClick={handleLogout}>
          로그아웃
        </button>

        <DesktopIcon
          label="메신저"
          symbol="✉️"
          badgeCount={unreadCount}
          onOpen={handleOpenMessenger}
        />

        <DesktopIcon
          label="게시판"
          symbol="📋"
          onOpen={() => openWindow('board')}
        />
      </div>

      {/* 열려 있는 창 표시 */}
      <div className="desktop-windows">

        {openWindows.messenger && (
          <Messenger
            {...getWindowProps('messenger')}

            onClose={handleCloseMessenger}
            conversationTarget={selectedConversation}
            onSelectConversation={handleSelectConversation}

            messages={messages}
            messagesError={messagesError}
            currentUser={profile.nickname}
            currentUserUid={authUser.uid}
            users={users}
          />
        )}

        {openWindows.board && (
          <Board
            {...getWindowProps('board')}

            posts={posts}
            postsError={postsError}
            currentUser={profile.nickname}
            currentUserUid={authUser.uid}
          />
        )}

      </div>
    </>
  )
}

export default App