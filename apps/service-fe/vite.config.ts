import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

import { blockReservedPaths, reservedRoutesGuard } from './scripts/reserved-routes.ts';

const PORT = 5173;

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');

  return {
    base: '/',
    plugins: [
      // ! 파일 기반 라우팅. 설정은 tsr.config.json 에 있다(CLI `tsr generate` 와 공유). react() 보다 앞에 둔다.
      tanstackRouter(),
      // ! /admin 이하 라우트가 생기면 dev 는 에러 오버레이, build 는 실패. → scripts/reserved-routes.ts
      reservedRoutesGuard(),
      // ! service-fe 서버로 들어온 /admin 요청은 403. 사용자가 서비스 쪽에서 admin 으로 갈 수 없게 한다.
      blockReservedPaths(),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: { '@': resolve(import.meta.dirname, 'src') },
    },
    server: {
      host: true,
      port: PORT,
      strictPort: true,
      proxy: {
        // ! 로컬에선 localhost:3000, docker compose 안에선 http://backend:3000 으로 붙는다.
        '/api': { target: env.API_PROXY_TARGET ?? 'http://localhost:3000', changeOrigin: true },
      },
    },
    preview: { port: PORT, strictPort: true },
  };
});
