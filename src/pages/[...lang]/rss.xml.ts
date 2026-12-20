import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { href, isDraft, langPaths, name, posts, t, type Lang } from '../../site';

export const getStaticPaths = langPaths;

export async function GET({ site, props }: APIContext) {
  const lang = props.lang as Lang;
  const items = (await posts(lang)).filter((p) => p.lang === lang && !isDraft(p.entry));
  return rss({
    title: name,
    description: t[lang].intro,
    site: site!,
    items: items.map((p) => ({
      title: p.entry.data.title,
      description: p.entry.data.summary,
      pubDate: p.entry.data.date,
      link: href(lang, `writing/${p.slug}/`),
    })),
  });
}
