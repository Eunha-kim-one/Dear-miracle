import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// 같은 프로젝트의 미리보기가 새 빌드를 제공 중이면 중복 실행하지 않는다.
async function findPreview() {
    const dir = resolve('node_modules/.vite/lock')
    const files = await readdir(dir).catch(() => [])
    const html = await readFile('dist/index.html', 'utf8')
    for (const file of files) {
        if (!file.endsWith('.json')) continue
        try {
            const lock = JSON.parse(await readFile(resolve(dir, file), 'utf8'))
            if (lock.command !== 'preview' || resolve(lock.root) !== process.cwd()) continue
            const url = lock.urls.local[0]
            if (!/^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d+\/$/.test(url)) continue
            const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(2000) })
            if (response.ok && await response.text() === html) return url
        } catch {
            // 종료 중이거나 오래된 잠금 파일의 정리는 Vite에 맡긴다.
        }
    }
}

const existing = await findPreview()
if (existing) {
    console.log(`기존 미리보기에서 최신 빌드를 사용 중입니다. 브라우저에서 새로고침하세요.\n  ➜  Local: ${existing}`)
} else {
    const cli = fileURLToPath(new URL('./bin/vite.js', import.meta.resolve('vite/package.json')))
    const server = spawn(process.execPath, [cli, 'preview', ...process.argv.slice(2)], { stdio: 'inherit' })
    server.on('exit', code => { process.exitCode = code ?? 1 })
}
