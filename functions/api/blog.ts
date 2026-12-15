// GET /api/blog: the posts this site shows, read live from the blog's public API.
// Which posts appear is set in data/blog.json (editable from /admin) and bundled at deploy.
// The blog API only allows its own origin for CORS, so the browser asks this function instead.

import config from '../../data/blog.json';
import { fetchCards, type BlogConfig } from '../../src/lib/blog-core';

const CACHE_SECONDS = 600;

export async function onRequestGet(context: EventContext<unknown, any, Record<string, unknown>>) {
  const { request } = context;
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 12, 1), 50);
  // The home page follows the mode set in the admin; /blog/ asks for the latest posts.
  const mode = url.searchParams.get('mode') === 'latest' ? 'latest' : 'config';

  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/blog?limit=${limit}&mode=${mode}`, { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const { cards, live } = await fetchCards(
    mode === 'latest' ? { ...(config as BlogConfig), mode: 'latest' } : (config as BlogConfig),
  );
  const response = new Response(JSON.stringify({ posts: cards.slice(0, limit), live }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      // A failed read is cached briefly so the blog API gets a moment to recover.
      'Cache-Control': `public, max-age=${live ? CACHE_SECONDS : 60}`,
    },
  });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
