import { doc, writeBatch } from 'firebase/firestore'

const BATCH_SIZE = 500

export async function commitMessageReads(db, messageIds) {
    const ids = [...new Set(messageIds)]
    const commits = []

    // 실시간 구독이 갱신되기 전에 모든 묶음을 로컬 쓰기 대기열에 넣는다.
    for (let start = 0; start < ids.length; start += BATCH_SIZE) {
        const batch = writeBatch(db)
        for (const id of ids.slice(start, start + BATCH_SIZE)) {
            batch.update(doc(db, 'messages', id), { read: true })
        }
        commits.push(batch.commit())
    }

    await Promise.all(commits)
}
