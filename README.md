# jongseonkim734.github.io

개인 사이트. [Astro](https://astro.build)로 만들고, `main`에 올리면 GitHub Pages에 저절로 올라간다.

- **글 쓰기**: `drafts/`에 `이름.ko.md`(한국어) · `이름.en.md`(영어)를 만들어 쓴다. 이 폴더는 GitHub에 올라가지 않는다. 다 쓰면 `writing/`으로 옮긴다.
- **글 맨 위**: `title` · `date` · `summary`(없어도 됨).
- **미리보기**: `npm run dev` → http://localhost:4321 (끄기: `npx astro dev stop`)
- **댓글**: Supabase. 표와 규칙은 `supabase/comments.sql`, 주소는 `src/site.ts`.
