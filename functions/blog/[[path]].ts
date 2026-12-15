// /blog/*: reading pages are built at deploy (src/pages/blog/[slug].astro). A post published after
// the last build has no page here yet, so its address forwards to the same post on the blog itself
// until the next build (the deploy workflow also rebuilds on a schedule).

import config from '../../data/blog.json';

const SLUG = /^[a-z0-9][a-z0-9-]{0,200}$/;

export async function onRequestGet(context: EventContext<unknown, any, Record<string, unknown>>) {
  const response = await context.next();
  if (response.status !== 404) return response;

  const raw = context.params.path;
  const parts = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean) as string[];
  const slug = parts.length === 1 ? decodeURIComponent(parts[0]).toLowerCase() : '';
  if (!SLUG.test(slug) || (config.hide ?? []).includes(slug)) return response;

  const target = `${config.blogUrl.replace(/\/$/, '')}/blog/${slug}`;
  return new Response(null, {
    status: 302,
    headers: { Location: target, 'Cache-Control': 'public, max-age=300' },
  });
}
