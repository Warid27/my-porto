// /blog/posts.json: the posts that have a reading page and a cover card on this site, from the
// last build. blog.warid.web.id reads it to point search engines here (canonical) and to show
// the same cover cards.
import type { APIRoute } from 'astro';
import site from '../../../data/site.json';
import { postPath } from '../../lib/blog-core';
import { buildTimePosts } from '../../lib/blog-data';
import { coverPath } from '../../lib/covers';

export const GET: APIRoute = async () => {
  const { posts, live } = await buildTimePosts();
  const domain = site.domain.replace(/\/$/, '');
  const body = {
    built: new Date().toISOString(),
    live,
    posts: posts.map((p) => ({
      slug: p.slug,
      url: `${domain}${postPath(p.slug)}`,
      cover: `${domain}${coverPath(p.slug)}`,
      cover_small: `${domain}${coverPath(p.slug, 'small')}`,
      category: p.category.label,
    })),
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
