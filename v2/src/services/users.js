import { db } from './firebase.js'
import { doc, 
    getDoc, 
    setDoc, 
    collection,
    onSnapshot } from 'firebase/firestore'

// 특정 UID에 해당하는 사용자 정보 가져오기
export const getUserProfile = async (uid) => {

    // users 컬렉션에서 해당 UID의 문서를 가리킴
    const userRef = doc(db, 'users', uid)

    // Firestore에서 문서 가져오기
    const snapshot = await getDoc(userRef)

    // 문서가 있으면 데이터를 반환, 없으면 null 반환
    return snapshot.exists() ? snapshot.data() : null
}

// 사용자의 닉네임 저장
export const saveUserProfile = async (uid, nickname) => {

    const userRef = doc(db, 'users', uid)

    // 해당 UID의 문서에 닉네임 저장
    await setDoc(userRef, {
        nickname: nickname.trim()
    })
}

// 등록된 사용자 목록을 실시간으로 가져오는 함수
export const watchUsers = (callback, onError) => {

    const usersRef = collection(db, 'users')

    return onSnapshot(usersRef, (snapshot) => {

        const users = snapshot.docs.map((item) => ({
            ...item.data(),
            uid: item.id
        }))

        callback(users)

    }, onError)
}