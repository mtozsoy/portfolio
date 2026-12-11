// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Update SITE_URL (or this fallback) once the custom domain is live.
const site = process.env.SITE_URL ?? 'https://portfolio-seven-gamma-g8lyek7mf5.vercel.app';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  integrations: [
    react(),
    mdx(),
    sitemap({
      i18n: { defaultLocale: 'tr', locales: { tr: 'tr-TR', en: 'en-US' } },
    }),
  ],
  i18n: {
    defaultLocale: 'tr',
    locales: ['tr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    },
  },
});
