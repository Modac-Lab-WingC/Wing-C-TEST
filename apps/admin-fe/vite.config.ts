import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const PORT = 5174;

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');

  return {
    base: '/admin/',
    plugins: [
      // ! 파일 기반 라우팅. 설정은 tsr.config.json 에 있다(CLI `tsr generate` 와 공유). react() 보다 앞에 둔다.
      tanstackRouter(),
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
