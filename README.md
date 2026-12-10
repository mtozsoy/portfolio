# Portfolio

Personal site of Emrullah Mete Özsoy. Astro + MDX, a React Three Fiber hero, deployed on Vercel.

- Turkish at `/`, English at `/en/`.
- Projects and experience live in `src/data/` (`projects.ts`, `experience.ts`).
- UI text for both languages lives in `src/i18n/ui.ts`.
- Downloadable CVs (phone number removed) live in `public/cv/`.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## Write a blog post

Add `src/content/blog/<slug>.mdx`:

```mdx
---
title: Post title
description: One sentence for lists and search results.
date: 2026-12-10
lang: tr          # tr -> /blog/<slug>, en -> /en/blog/<slug>
tags: [llm, rag]
draft: false      # true = visible only in npm run dev
---

Text here.
```

The blog link, the home page "recent posts" block and the RSS link appear on
their own once at least one non-draft post exists.

## Deploy

Vercel builds the `main` branch automatically. When a custom domain is added,
set the `SITE_URL` environment variable in Vercel (used for sitemap, RSS and
canonical links).
