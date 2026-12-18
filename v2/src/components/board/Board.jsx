import WindowFrame from '../common/WindowFrame.jsx'
import { useState } from 'react'
import {
    createPost,
    updatePost,
    deletePost
} from '../../services/posts.js'

const Board = ({
    onClose,
    zIndex,
    onActivate,
    position,
    setPosition,
    titlebarRef,
    posts,
    currentUser,
    currentUserUid,
    postsError,
    onMessageAuthor
}) => {

    // 게시글 작성 및 수정 상태
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [editingPostId, setEditingPostId] = useState(null)

    // 선택된 게시글
    const [selectedPostId, setSelectedPostId] = useState(null)

    // 데이터베이스 작업 상태 및 오류
    const [isBusy, setIsBusy] = useState(false)
    const [actionError, setActionError] = useState('')

    const selectedPost = posts.find(
        (post) => post.id === selectedPostId
    )

    // 닉네임이 아니라 UID를 비교하여 작성자 확인
    const isOwner =
        selectedPost &&
        selectedPost.authorUid === currentUserUid

    // 입력창 및 수정 상태 초기화
    const resetEditor = () => {
        setTitle('')
        setContent('')
        setEditingPostId(null)
    }

    // 게시글 작성 또는 수정
    const handleSavePost = async () => {

        if (isBusy) return

        if (title.trim() === '' || content.trim() === '') {
            return
        }

        setIsBusy(true)
        setActionError('')

        try {

            if (editingPostId !== null) {

                // 기존 게시글을 Firestore에서 수정
                await updatePost(
                    editingPostId,
                    title.trim(),
                    content.trim()
                )

            } else {

                // Firestore에 새로운 게시글 등록
                await createPost({
                    title: title.trim(),
                    content: content.trim(),
                    author: currentUser,
                    authorUid: currentUserUid
                })
            }

            resetEditor()

        } catch (error) {

            console.error(error.code)
            setActionError('게시글 저장에 실패했습니다.')

        } finally {

            // 성공 여부와 관계없이 작업 종료
            setIsBusy(false)
        }
    }

    // 선택한 게시글을 Firestore에서 삭제
    const handleDeletePost = async () => {

        if (!isOwner || isBusy) return

        setIsBusy(true)
        setActionError('')

        try {

            await deletePost(selectedPostId)

            if (editingPostId === selectedPostId) {
                resetEditor()
            }

            setSelectedPostId(null)

        } catch (error) {

            console.error(error.code)
            setActionError('게시글 삭제에 실패했습니다.')

        } finally {

            setIsBusy(false)
        }
    }

    // 기존 게시글 내용을 입력창으로 불러오기
    const handleStartEdit = () => {

        if (!isOwner || isBusy) return

        setEditingPostId(selectedPost.id)
        setTitle(selectedPost.title)
        setContent(selectedPost.content)
        setActionError('')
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
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목을 입력하세요"
                maxLength={100}
                disabled={isBusy}
            />

            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="내용을 입력하세요"
                maxLength={5000}
                disabled={isBusy}
            />

            <button
                onClick={handleSavePost}
                disabled={isBusy}
            >
                {editingPostId === null
                    ? '게시글 등록'
                    : '수정 저장'}
            </button>

            {editingPostId !== null && (
                <button
                    onClick={resetEditor}
                    disabled={isBusy}
                >
                    수정 취소
                </button>
            )}

            {/* 오류가 발생하면 안내 표시 */}
            {postsError && <p>{postsError}</p>}
            {actionError && <p>{actionError}</p>}

            {/* 게시글이 없을 때 표시 */}
            {!postsError && posts.length === 0 && (
                <p>게시글이 없습니다.</p>
            )}

            {/* Firestore에서 전달받은 게시글 목록 */}
            {posts.map((post) => (
                <div key={post.id}>
                    <button
                        onClick={() => setSelectedPostId(post.id)}
                        disabled={isBusy}
                    >
                        {post.title}
                    </button>

                    <p>{post.author}</p>
                </div>
            ))}

            {/* 게시글 상세 보기 */}
            {selectedPost && (
                <div>
                    <h3>{selectedPost.title}</h3>
                    <p>작성자: {selectedPost.author}</p>
                    <p>{selectedPost.content}</p>

                    {/* UID가 일치하는 작성자에게만 표시 */}
                    {isOwner && (
                        <>
                            <button
                                onClick={handleStartEdit}
                                disabled={isBusy}
                            >
                                수정
                            </button>

                            <button
                                onClick={handleDeletePost}
                                disabled={isBusy}
                            >
                                삭제
                            </button>
                        </>
                    )}
                    
                    {/* 다른 사용자의 게시글에서만 쪽지 버튼 표시 */}
                    {!isOwner && selectedPost.authorUid && (
                        <button
                            onClick={() => onMessageAuthor(
                                selectedPost.authorUid,
                                selectedPost.id
                            )}
                        >
                            작성자에게 쪽지 보내기
                        </button>
                    )}

                    <button
                        onClick={() => setSelectedPostId(null)}
                        disabled={isBusy}
                    >
                        상세 보기 닫기
                    </button>
                </div>
            )}
        </WindowFrame>
    )
}

export default Board