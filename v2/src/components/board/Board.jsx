import WindowFrame from '../common/WindowFrame.jsx'
import { useState } from 'react'

// App에서 전달받은 창 제어 정보
const Board = ({
    onClose,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef,
    posts,
    setPosts,
    currentUser
}) => {

    // 입력창에 작성 중인 게시글 제목
    const [title, setTitle] = useState('')

    // 입력창에 작성 중인 게시글 본문
    const [content, setContent] = useState('')

    // 현재 수정 중인 게시글 ID
    // null이면 새 게시글을 작성하는 상태
    const [editingPostId, setEditingPostId] = useState(null)

    // 현재 선택한 게시글의 ID를 저장
    // 처음에는 선택한 게시글이 없음
    const [selectedPostId, setSelectedPostId] = useState(null)

    // 전체 게시글 중 선택한 ID와 일치하는 게시글 찾기
    const selectedPost = posts.find(
        (post) => post.id === selectedPostId
    )

    // 게시글을 등록하는 함수
    // 새 게시글 등록 또는 기존 게시글 수정
    const handleSavePost = () => {

        // 빈 제목이나 본문은 저장하지 않음
        if (title.trim() === '' || content.trim() === '') {
            return
        }

        // 수정 중인 게시글이 있다면
        if (editingPostId !== null) {

            // 수정할 게시글만 찾아 제목과 본문을 변경
            setPosts(
                posts.map((post) =>
                    post.id === editingPostId &&
                        post.author === currentUser
                        ? { ...post, title: title, content: content }
                        : post
                )
            )

        } else {

            // 수정 중인 게시글이 없다면 새로운 게시글 등록
            setPosts([
                ...posts,
                {
                    id: Date.now(),
                    author: currentUser,
                    title: title,
                    content: content
                }
            ])
        }

        // 저장 후 입력창과 수정 상태 초기화
        setTitle('')
        setContent('')
        setEditingPostId(null)
    }

    // 게시글을 삭제하는 함수
    const handleDeletePost = () => {

        // 선택한 게시글이 없거나 내가 작성한 글이 아니면 종료
        if (!selectedPost || selectedPost.author !== currentUser) {
            return
        }

        // 삭제할 게시글을 제외한 나머지 게시글만 저장
        setPosts(
            posts.filter((post) => post.id !== selectedPostId)
        )

        // 삭제한 게시글의 선택 상태를 초기화
        setSelectedPostId(null)

        // 수정 중이던 게시글을 삭제했다면 입력 상태도 초기화
        if (editingPostId === selectedPostId) {
            setEditingPostId(null)
            setTitle('')
            setContent('')
        }

    }


    // 선택한 게시글의 내용을 기존 입력창으로 불러오기
    const handleStartEdit = () => {

        // 내가 작성한 게시글만 수정 가능
        if (!selectedPost || selectedPost.author !== currentUser) {
            return
        }

        // 수정할 게시글의 ID 저장
        setEditingPostId(selectedPost.id)

        // 기존 제목과 본문을 입력창에 넣기
        setTitle(selectedPost.title)
        setContent(selectedPost.content)
    }

    return (
        <WindowFrame
            title="게시판"
            onClose={onClose}
            zIndex={zIndex}
            onActivate={onActivate}
            position={position}
            setPosition={setPosition}
            titlebarRef={titlebarRef}
        >
            {/* 게시글 제목 입력창 */}
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목을 입력하세요"
            />

            {/* 게시글 본문 입력창 */}
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="내용을 입력하세요"
            />

            <button onClick={handleSavePost}>
                {editingPostId === null ? '게시글 등록' : '수정 저장'}
            </button>

            {editingPostId !== null && (
                <button onClick={() => {
                    setEditingPostId(null)
                    setTitle('')
                    setContent('')
                }}>
                    수정 취소
                </button>
            )}

            {/* 게시글 배열을 순회하며 게시글마다 화면 요소를 생성 */}
            {posts.map((post) => (
                <div
                    key={post.id}>
                    <button onClick={() => setSelectedPostId(post.id)}>
                        {post.title}
                    </button>

                    <p>{post.author}</p>
                </div>
            ))}

            {/* 선택한 게시글이 존재할 때만 상세 내용 표시 */}
            {selectedPost && (
                <div>
                    <h3>{selectedPost.title}</h3>
                    <p>작성자: {selectedPost.author}</p>
                    <p>{selectedPost.content}</p>

                    {/* 내가 작성한 게시글에만 수정 및 삭제 버튼 표시 */}
                    {selectedPost.author === currentUser && (
                        <>
                            <button onClick={handleStartEdit}>
                                수정
                            </button>

                            <button onClick={handleDeletePost}>
                                삭제
                            </button>
                        </>
                    )}


                    <button onClick={() => setSelectedPostId(null)}>
                        상세 보기 닫기
                    </button>
                </div>
            )}

        </WindowFrame>
    )
}

export default Board