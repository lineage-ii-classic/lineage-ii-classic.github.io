import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages：部署到 https://<帳號>.github.io/<repo>/ 時，
// 由 deploy.yml 帶入 SITE_URL 與 SITE_BASE；本機預覽用預設值。
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'ignore',
  // 交易市集頁 2026-12-29 換成天堂II動畫，舊網址轉過去
  redirects: { '/contact': '/videos/' },
  vite: {
    plugins: [tailwindcss()],
  },
});
