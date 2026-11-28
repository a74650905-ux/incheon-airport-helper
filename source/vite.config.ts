import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 처럼 /저장소이름/ 하위 경로에서 열려도 자산 경로가 깨지지 않게 상대 경로로 빌드합니다.
  base: './',
})
