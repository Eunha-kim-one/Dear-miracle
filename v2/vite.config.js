import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        { name: 'db', test: /node_modules[\\/]@firebase[\\/]firestore[\\/]/ },
                        { name: 'firebase-core', test: /node_modules[\\/]@firebase[\\/](?!firestore[\\/])/ }
                    ]
                }
            }
        }
    },
    plugins: [
        react(),

        VitePWA({

            // 직접 작성한 서비스 워커 사용
            strategies: 'injectManifest',

            srcDir: 'src',
            filename: 'sw.js',

            // 기존 manifest.webmanifest 사용
            manifest: false,

            // 서비스 워커는 직접 등록
            injectRegister: false,

            // 빌드된 정적 파일만 캐싱 대상으로 지정
            injectManifest: {
                rollupFormat: 'iife',
                globPatterns: [
                    'index.html',
                    'assets/**/*.{js,css,png,jpg,jpeg,webp,svg,woff,woff2}',
                    'appicons/*.png',
                    'manifest.webmanifest'
                ]
            }
        })
    ]
})
