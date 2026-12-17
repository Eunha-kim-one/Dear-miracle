import { useState, useRef } from 'react'
import Messenger from './components/messenger/Messenger.jsx'
import Board from './components/board/Board.jsx'
import './App.css'
import DesktopIcon from './components/desktop/DesktopIcon.jsx'
import { restoreWindowIfOutside } from './utils/window.js'



// 각 창의 기본 위치를 한곳에서 관리
// 창을 복구할 때도 이 좌표를 재사용
const initialPositions = {
  messenger: { x: 150, y: 50 },
  board: { x: 650, y: 100 }
}


function App() {

  // 실제 메신저 제목 표시줄을 참조하기 위한 상자
  const messengerTitlebarRef = useRef(null)

  // 실제 게시판 제목 표시줄을 참조하기 위한 상자
  const boardTitlebarRef = useRef(null)

  // 테스트용 사용자 이름을 변수로 관리
  const currentUser = '은하'
  const userA = '유저A'
  const userB = '유저B'
  // 대화 가능한 상대들을 하나의 배열로 관리
  // 사용자가 늘어나면 배열에 데이터를 추가하면 됨
  const users = [userA, userB]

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
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: currentUser,
      receiver: userA,
      text: '안녕하세요!'
    },
    {
      id: 2,
      sender: userA,
      receiver: currentUser,
      text: '반가워요!'
    },
    {
      id: 3,
      sender: currentUser,
      receiver: userA,
      text: '디어미라클 V2입니다.'
    }
  ])

  const [posts, setPosts] = useState([
    {
      id: 1,
      author: currentUser,
      title: '디어미라클 V2',
      content: '새로운 게시판입니다!'
    },
    {
      id: 2,
      author: userA,
      title: '첫 게시글',
      content: '안녕하세요!'
    }
  ])

  return (
    <>
      {/* 바탕화면 아이콘들을 모아서 배치하는 영역 */}
      <div className="desktop-icons">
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
            setMessages={setMessages}
            currentUser={currentUser}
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
            setPosts={setPosts}
            currentUser={currentUser}
          />
        )}
      </div>
    </>
  )
}

export default App