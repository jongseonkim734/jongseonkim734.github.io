import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// writing/ = 올라가는 글, drafts/ = 이 Mac에서만 보이는 글(GitHub에도 안 올라간다).
// 이름.ko.md · 이름.en.md — 이름이 같으면 같은 글의 두 언어.
const writing = defineCollection({
  loader: glob({
    base: '.',
    pattern: ['writing/*.{ko,en}.md', 'drafts/*.{ko,en}.md'],
    generateId: ({ entry }) => entry.replace(/^.*\//, '').replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
  }),
});

export const collections = { writing };
