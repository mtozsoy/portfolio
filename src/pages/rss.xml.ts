import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, postHref } from '../lib/blog';
import { site } from '../i18n/ui';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${site.name} | Blog`,
    description: 'Backend, LLM ve makine öğrenmesi üzerine notlar / Notes on backend, LLMs and ML.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: postHref(post),
      categories: post.data.tags,
    })),
  });
}
