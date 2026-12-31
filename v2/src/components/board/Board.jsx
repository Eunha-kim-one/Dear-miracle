import WindowFrame from '../common/WindowFrame.jsx'
import './Board.css'
import { useState } from 'react'
import {
    createPost,
    updatePost,
    deletePost
} from '../../services/posts.js'

const Board = ({
    windowProps,
    posts,
    currentUser,
    currentUserUid,
    postsError,
    onMessageAuthor,
    selectedPostId,
    onSelectPost
}) => {

    // 게시글 작성 및 수정 상태
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [editingPostId, setEditingPostId] = useState(null)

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

        if (!isOwner || isBusy || !confirm('이 게시글을 삭제할까요?')) return

        setIsBusy(true)
        setActionError('')

        try {

            await deletePost(selectedPostId)

            if (editingPostId === selectedPostId) {
                resetEditor()
            }

            onSelectPost(null)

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
            {...windowProps}
        >
            <div className="board-ui">
                <details>
                    <summary>교류 게시판 이용 안내</summary>
                    <p>동아리 회원에게 공개되는 게시판이에요. 활동이 끝나면 글에 한 줄 기록을 남겨 주세요. 작성자에게는 쪽지를 보낼 수 있어요.</p>
                </details>

                {/* 게시글 작성 및 수정 영역 */}
                <div className="board-editor">

                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="제목을 입력하세요"
                        aria-label="게시글 제목"
                        maxLength={100}
                        disabled={isBusy}
                    />

                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="내용을 입력하세요"
                        aria-label="게시글 내용"
                        maxLength={5000}
                        disabled={isBusy}
                    />

                    <div className="board-actions">

                        <button
                            className="board-button"
                            onClick={handleSavePost}
                            disabled={isBusy}
                        >
                            {editingPostId === null
                                ? '게시글 등록'
                                : '수정 저장'}
                        </button>

                        {editingPostId !== null && (
                            <button
                                className="board-button"
                                onClick={resetEditor}
                                disabled={isBusy}
                            >
                                수정 취소
                            </button>
                        )}

                    </div>
                </div>

                {/* 오류 표시 */}
                {postsError && (
                    <p className="board-error">{postsError}</p>
                )}

                {actionError && (
                    <p className="board-error">{actionError}</p>
                )}

                {/* 게시글 목록 */}
                <div className="board-list">

                    {!postsError && posts.length === 0 && (
                        <p className="board-empty">
                            게시글이 없습니다.
                        </p>
                    )}

                    {posts.map((post) => (
                        <button
                            key={post.id}
                            className={
                                post.id === selectedPostId
                                    ? 'board-post selected'
                                    : 'board-post'
                            }
                            onClick={() => onSelectPost(post.id)}
                            disabled={isBusy}
                            aria-pressed={post.id === selectedPostId}
                        >
                            <strong>{post.title}</strong>

                            <span className="board-meta">
                                {post.author} · {post.createdAt?.toDate?.().toLocaleDateString('ko-KR')}
                            </span>
                        </button>
                    ))}

                </div>

                {/* 게시글 상세 보기 */}
                {selectedPost && (
                    <div className="board-detail">

                        <h3>{selectedPost.title}</h3>

                        <p className="board-meta">
                            작성자: {selectedPost.author}
                        </p>

                        <p className="board-text">
                            {selectedPost.content}
                        </p>

                        <div className="board-actions">

                            {isOwner && (
                                <>
                                    <button
                                        className="board-button"
                                        onClick={handleStartEdit}
                                        disabled={isBusy}
                                    >
                                        수정
                                    </button>

                                    <button
                                        className="board-button danger"
                                        onClick={handleDeletePost}
                                        disabled={isBusy}
                                    >
                                        삭제
                                    </button>
                                </>
                            )}

                            {!isOwner && selectedPost.authorUid && (
                                <button
                                    className="board-button"
                                    onClick={() => onMessageAuthor(
                                        selectedPost.authorUid,
                                        selectedPost.id
                                    )}
                                    disabled={isBusy}
                                >
                                    작성자에게 쪽지 보내기
                                </button>
                            )}

                            <button
                                className="board-button"
                                onClick={() => onSelectPost(null)}
                                disabled={isBusy}
                            >
                                상세 보기 닫기
                            </button>

                        </div>
                    </div>
                )}

            </div>
        </WindowFrame>
    )
}

export default Board
