// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Actions에서 배포할 때 SITE_URL / BASE_PATH 가 자동으로 채워집니다.
export default defineConfig({
  // GitHub Pages 배포 도구가 사용자 도메인을 http:// 로 알려 줘서 https:// 로 고친다 (사이트는 HTTPS 강제)
  site: process.env.SITE_URL?.replace(/^http:\/\//, 'https://') || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});
