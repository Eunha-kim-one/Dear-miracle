
// 컴포넌트 구간
import Messenger from './components/messenger/Messenger.jsx'
import Board from './components/board/Board.jsx'
import DesktopIcon from './components/desktop/DesktopIcon.jsx'
import Memo from './components/memo/Memo.jsx'
import DesktopEffects from './components/desktop/DesktopEffects.jsx'
import AuthPanel from './components/auth/AuthPanel.jsx'

// 훅 구간
import { useWindows } from './hooks/useWindows.js'
import { useDesktopData } from './hooks/useDesktopData.js'
import { useAuthProfile } from './hooks/useAuthProfile.js'
import { useState } from 'react'
import { useWallpaper } from './hooks/useWallpaper.js'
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

  // 배경화면 변경 및 복원 기능
  const {
    changeWallpaper,
    resetWallpaper
  } = useWallpaper()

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

  // 현재 선택한 게시글 정보
  const [postTarget, setPostTarget] = useState(null)

  // 현재 로그인한 계정의 게시글 선택 정보만 사용
  const selectedPostId =
    postTarget?.ownerUid === authUser?.uid
      ? postTarget?.id ?? null
      : null

  // 게시글 선택 및 선택 해제
  const handleSelectPost = (postId) => {
    if (!authUser) return

    setPostTarget(
      postId
        ? { ownerUid: authUser.uid, id: postId }
        : null
    )
  }

  // 게시판 창 열기
  const handleOpenBoard = () => {
    if (!openWindows.board) {
      setPostTarget(null)
    }

    openWindow('board')
  }

  // 게시판 창 닫기
  const handleCloseBoard = () => {
    setPostTarget(null)
    getWindowProps('board').onClose()
  }

  // 메신저에서 연결 게시글 열기
  const handleOpenLinkedPost = (postId) => {

    if (!authUser || !postId) return

    // 현재 게시글 목록에 존재하는지 확인
    if (!posts.some((post) => post.id === postId)) return

    // 게시글 선택
    handleSelectPost(postId)

    // 게시판 창 열기
    openWindow('board')
  }

  // 대화 상대 선택
  const handleSelectConversation = (uid, postId = '') => {

    if (!authUser || !uid) return

    setConversationTarget({
      ownerUid: authUser.uid,
      uid: uid,
      postId: postId
    })
  }

  // 연결 게시글 정보만 초기화
  const handleClearPostLink = (target) => {

    setConversationTarget((previous) => {

      // 전송 도중 대화 상대가 바뀌었다면 유지
      if (previous !== target) return previous

      return {
        ...previous,
        postId: ''
      }
    })
  }

  // 게시판에서 작성자에게 쪽지 보내기
  const handleOpenPostMessage = (uid, postId) => {

    // 본인에게는 쪽지를 보내지 않음
    if (!authUser || !uid || uid === authUser.uid) return

    // 대화 상대와 연결 게시글 지정
    handleSelectConversation(uid, postId)

    // 메신저 창 열기
    openWindow('messenger')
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
    return (
      <AuthPanel title="사용자 확인 중...">
        <p>잠시만 기다려 주세요.</p>
      </AuthPanel>
    )
  }

  // 로그인하지 않은 사용자
  if (!authUser) {
    return (
      <AuthPanel title="로그인">
        <button onClick={handleLogin}>
          Google 로그인
        </button>
      </AuthPanel>
    )
  }

  // 프로필 조회 중
  if (!profileReady) {
    return (
      <AuthPanel title="프로필 확인 중...">
        <p>잠시만 기다려 주세요.</p>
      </AuthPanel>
    )
  }

  // 프로필 조회 실패
  if (profileError) {
    return (
      <AuthPanel title="프로필 조회 실패">
        <p className="auth-error">{profileError}</p>

        <button onClick={handleLogout}>
          로그아웃
        </button>
      </AuthPanel>
    )
  }

  // 닉네임을 등록하지 않은 사용자
  if (!profile) {
    return (
      <AuthPanel title="닉네임 등록">

        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="사용할 닉네임"
          aria-label="닉네임"
          maxLength={30}
        />

        <button onClick={handleSaveNickname}>
          등록
        </button>

        {nicknameError && (
          <p className="auth-error">
            {nicknameError}
          </p>
        )}

        <button onClick={handleLogout}>
          로그아웃
        </button>

      </AuthPanel>
    )
  }

  return (
    <>
      <DesktopEffects />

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
          onOpen={handleOpenBoard}
        />

        <DesktopIcon
          label="배경 변경"
          symbol="🖼️"
          onOpen={changeWallpaper}
        />

        <DesktopIcon
          label="기본 배경"
          symbol="↩️"
          onOpen={resetWallpaper}
        />


      </div>

      {/* 메모 위젯 */}
      <Memo />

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
            posts={posts}
            onClearPostLink={handleClearPostLink}
            onOpenLinkedPost={handleOpenLinkedPost}

          />
        )}

        {openWindows.board && (
          <Board
            {...getWindowProps('board')}

            posts={posts}
            postsError={postsError}
            currentUser={profile.nickname}
            currentUserUid={authUser.uid}
            onMessageAuthor={handleOpenPostMessage}
            onClose={handleCloseBoard}
            selectedPostId={selectedPostId}
            onSelectPost={handleSelectPost}
          />
        )}

      </div>
    </>
  )
}

export default App