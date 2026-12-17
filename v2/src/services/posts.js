import { db } from './firebase.js'
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp
} from 'firebase/firestore'

// 게시판 컬렉션 주소
const postsRef = collection(db, 'posts')

// 게시글 목록 실시간 조회
export const watchPosts = (callback, onError) => {

    // 최신 게시글 50개를 조회
    const q = query(
        postsRef,
        orderBy('createdAt', 'desc'),
        limit(50)
    )

    // Firestore 데이터 변경 감시
    return onSnapshot(q, (snapshot) => {

        // Firestore 문서를 기존 React 게시글 객체 형태로 변환
        const posts = snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id
        }))

        callback(posts)

    }, onError)
}

// 게시글 등록
export const createPost = async ({
    title, content, author, authorUid
}) => {

    await addDoc(postsRef, {
        title,
        content,
        author,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    })
}

// 게시글 수정
export const updatePost = async (id, title, content) => {

    await updateDoc(doc(db, 'posts', id), {
        title,
        content,
        updatedAt: serverTimestamp()
    })
}

// 게시글 삭제
export const deletePost = async (id) => {

    await deleteDoc(doc(db, 'posts', id))
}