/**
 * Reads posts from the blog's public API (api-blog.warid.web.id, the Hono worker in
 * Warid27/my-blogs-automation) and turns them into small cards for this site.
 *
 * Used twice: at build time by Astro (so the HTML already has posts), and at request
 * time by the Pages Function in functions/api/blog.ts (so new posts show up without a
 * rebuild). Which posts appear is set in data/blog.json, editable from the admin at admin-web.warid.web.id.
 */

export interface BlogConfig {
  blogUrl: string;
  apiUrl: string;
  mode: 'pick' | 'latest' | string;
  pick?: string[];
  hide?: string[];
  fallback?: { slug: string; title: string; date: string }[];
}

export interface BlogCard {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  minutes: number;
  tags: string[];
  url: string;
}

interface ApiPost {
  slug: string;
  title: string;
  content?: string;
  tags?: string[] | string | null;
  word_count?: number | null;
  created_at?: string | null;
  status?: string | null;
}

const parseTags = (raw: ApiPost['tags']): string[] => {
  if (Array.isArray(raw)) return raw.filter((t): t is string => typeof t === 'string');
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === 'string') : [];
    } catch {
      return [];
    }
  }
  return [];
};

/** First real paragraph of a Markdown body, as plain text, cut at a word near `max`. */
export function excerptOf(markdown = '', max = 190): string {
  const body = markdown.replace(/^---[\s\S]*?---\s*/, '');
  const paragraph =
    body
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find((block) => block && !/^(#|>|\||!\[|```|[-*+] |\d+\. |<)/.test(block)) ?? '';
  const text = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}…`;
}

const minutesOf = (post: ApiPost): number => {
  const words = post.word_count ?? (post.content ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

export function toCards(posts: ApiPost[], config: BlogConfig): BlogCard[] {
  const hidden = new Set(config.hide ?? []);
  const visible = posts.filter((p) => p?.slug && p.title && !hidden.has(p.slug) && (p.status ?? 'published') === 'published');

  let chosen: ApiPost[];
  if (config.mode === 'pick' && config.pick?.length) {
    const bySlug = new Map(visible.map((p) => [p.slug, p]));
    chosen = config.pick.map((slug) => bySlug.get(slug)).filter((p): p is ApiPost => Boolean(p));
  } else {
    chosen = [...visible].sort((a, b) => +new Date(b.created_at ?? 0) - +new Date(a.created_at ?? 0));
  }

  const base = config.blogUrl.replace(/\/$/, '');
  return chosen.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: (p.created_at ?? '').slice(0, 10),
    excerpt: excerptOf(p.content),
    minutes: minutesOf(p),
    tags: parseTags(p.tags).slice(0, 3),
    url: `${base}/blog/${encodeURIComponent(p.slug)}`,
  }));
}

/** Cards built from the fallback list in data/blog.json, for when the API can't be reached. */
export function fallbackCards(config: BlogConfig): BlogCard[] {
  const base = config.blogUrl.replace(/\/$/, '');
  return (config.fallback ?? []).map((p) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    excerpt: '',
    minutes: 0,
    tags: [],
    url: `${base}/blog/${encodeURIComponent(p.slug)}`,
  }));
}

export async function fetchCards(
  config: BlogConfig,
  fetcher: typeof fetch = fetch,
  timeoutMs = 6000,
): Promise<{ cards: BlogCard[]; live: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetcher(`${config.apiUrl.replace(/\/$/, '')}/posts?page=1&limit=100`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Blog API answered ${res.status}`);
    const data = (await res.json()) as { posts?: ApiPost[] } | ApiPost[];
    const posts = Array.isArray(data) ? data : data.posts ?? [];
    return { cards: toCards(posts, config), live: true };
  } catch {
    return { cards: fallbackCards(config), live: false };
  } finally {
    clearTimeout(timer);
  }
}
