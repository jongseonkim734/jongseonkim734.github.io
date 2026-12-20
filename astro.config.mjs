import { defineConfig } from 'astro/config';

// 무료 주소. 도메인을 사면 이 한 줄만 바꾼다.
export default defineConfig({
  site: 'https://jongseonkim734.github.io',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
