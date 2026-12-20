import { getCollection } from 'astro:content';

export type Lang = 'ko' | 'en';
export const name = 'Jongseon Kim';
export const github = 'https://github.com/jongseonkim734';

/**
 * 댓글을 두는 Supabase 프로젝트(supabase/comments.sql). 둘 다 공개돼도 되는 값이다.
 * url을 비우면 댓글 칸이 나오지 않는다.
 */
export const comments = {
  url: 'https://yrjqwloudknypntdlong.supabase.co',
  key: 'sb_publishable_hl5hbGG-L6ch9ksxWCvFgA_LDola0BC',
};

export const langPaths = () => [
  { params: { lang: undefined }, props: { lang: 'ko' as Lang } },
  { params: { lang: 'en' }, props: { lang: 'en' as Lang } },
];

/** 한국어는 `/…`, 영어는 `/en/…`. */
export const href = (lang: Lang, path = '') => (lang === 'en' ? '/en/' : '/') + path;

export const t = {
  ko: {
    writing: '글',
    projects: '프로젝트',
    intro: '생각을 글로 적어 두는 곳입니다.',
    intro2: '비슷한 생각을 하는 사람과 이야기를 나누고 싶어서 열었습니다.',
    allWriting: '모든 글',
    allProjects: '모든 프로젝트',
    empty: '첫 글을 쓰고 있습니다.',
    back: '모든 글',
    only: '영어로만 쓴 글',
    draft: '초안',
    menu: '메뉴',
    skip: '본문으로 건너뛰기',
    missing: '없는 페이지입니다.',
    home: '처음으로',
    comments: '댓글',
    noComments: '아직 댓글이 없습니다.',
    commentsLoading: '댓글을 불러오는 중입니다.',
    commentsFailed: '댓글을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.',
    commentName: '이름',
    commentBody: '댓글',
    commentSend: '댓글 쓰기',
    commentSending: '올리는 중',
    commentNote: '이름과 댓글은 누구나 볼 수 있습니다. 접속 주소는 알아볼 수 없게 바꿔 도배를 막는 데만 씁니다.',
    commentHeld: '링크가 있는 댓글이라 확인한 뒤에 보입니다.',
    commentTooMany: '댓글을 너무 자주 쓰고 있습니다. 조금 뒤에 다시 써 주세요.',
    commentError: '댓글을 올리지 못했습니다. 쓴 글은 그대로 있으니 다시 눌러 주세요.',
    commentDelete: '지우기',
    commentDeleteAsk: '이 댓글을 지울까요? 되돌릴 수 없습니다.',
    commentDeleteError: '댓글을 지우지 못했습니다.',
  },
  en: {
    writing: 'Writing',
    projects: 'Projects',
    intro: 'I write down what I think here.',
    intro2: 'I opened it to find people who think about the same things, and to talk with them.',
    allWriting: 'All writing',
    allProjects: 'All projects',
    empty: 'The first piece is being written.',
    back: 'All writing',
    only: 'In Korean',
    draft: 'Draft',
    menu: 'Menu',
    skip: 'Skip to content',
    missing: 'This page does not exist.',
    home: 'Go home',
    comments: 'Comments',
    noComments: 'No comments yet.',
    commentsLoading: 'Loading comments.',
    commentsFailed: 'Comments could not be loaded. Try refreshing in a moment.',
    commentName: 'Name',
    commentBody: 'Comment',
    commentSend: 'Post comment',
    commentSending: 'Posting',
    commentNote: 'Your name and comment are public. Your network address is scrambled and used only to stop flooding.',
    commentHeld: 'Comments with links appear after they have been checked.',
    commentTooMany: 'That is a lot of comments at once. Please try again in a little while.',
    commentError: 'The comment was not posted. Your text is still here, so you can try again.',
    commentDelete: 'Delete',
    commentDeleteAsk: 'Delete this comment? This cannot be undone.',
    commentDeleteError: 'The comment could not be deleted.',
  },
} as const;

export const projects = [
  {
    name: 'Habitfolio',
    year: '2026',
    url: undefined as string | undefined,
    ko: '하루와 습관을 기록하는 iPhone · Mac 앱. 습관마다 주가가 있어서, 지킨 날이 쌓이면 오릅니다.',
    en: 'An iPhone and Mac app for keeping track of days and habits. Every habit has a stock price that rises as you keep it.',
  },
  {
    name: '반의반도체',
    year: '2026',
    url: 'https://github.com/jongseonkim734/banbando',
    ko: '반도체를 반의 반도 채 모르겠을 때 보는 페이지.',
    en: 'A page for when you understand less than a quarter of semiconductors. The name is a Korean pun on exactly that.',
  },
  {
    name: 'wafer-defect-spc',
    year: '2026',
    url: 'https://github.com/jongseonkim734/wafer-defect-spc',
    ko: '공개 데이터로 반도체 불량의 원인 인자를 고르고 웨이퍼 불량 무늬를 분류한 분석.',
    en: 'An analysis of public semiconductor data: picking the factors behind failures and classifying defect patterns on wafers.',
  },
];

export const isDraft = (entry: { filePath?: string }) => !entry.filePath?.startsWith('writing/');

/** 한 언어의 글 목록(최근이 위). 그 언어가 없는 글은 다른 언어 판을 보인다. */
export async function posts(lang: Lang) {
  const all = await getCollection('writing', (entry) => import.meta.env.DEV || !isDraft(entry));
  const bySlug = new Map<string, { slug: string; lang: Lang; entry: (typeof all)[number] }>();
  for (const entry of all) {
    const [, slug, l] = entry.id.match(/^(.*)\.(ko|en)$/)!;
    if (!bySlug.has(slug) || l === lang) bySlug.set(slug, { slug, lang: l as Lang, entry });
  }
  return [...bySlug.values()].sort((a, b) => +b.entry.data.date - +a.entry.data.date);
}

export const formatDate = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-GB', {
    year: 'numeric',
    month: lang === 'ko' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
