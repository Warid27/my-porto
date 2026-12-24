/**
 * Reads posts from the blog's public API (api-blog.warid.web.id, the Hono worker in
 * Warid27/my-blogs-automation) and turns them into small cards and full reading pages
 * (/blog/<slug>/) for this site.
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

import { imagesFromMetadata, type PostImage } from './post-images';
import { categoryOf, type Category } from './post-category';

/** A whole post, for the reading pages built at /blog/<slug>/. */
export interface BlogPost {
  slug: string;
  title: string;
  content: string;
  date: string;
  updated: string;
  excerpt: string;
  /** The meta description the blog wrote for the post, or the excerpt when it has none. */
  description: string;
  minutes: number;
  words: number;
  tags: string[];
  /** AI illustrations or credited Wikimedia Commons photos; the first is the cover. */
  images: PostImage[];
  /** The search phrase the post was written for, when the blog recorded one. */
  keyword: string;
  category: Category;
}

export interface BlogCard {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  minutes: number;
  tags: string[];
  url: string;
  category: Category;
}

interface ApiPost {
  slug: string;
  title: string;
  content?: string;
  tags?: string[] | string | null;
  word_count?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
  status?: string | null;
  metadata?: string | Record<string, unknown> | null;
}

/** Some generated titles come wrapped in quote marks; drop them. */
export const cleanTitle = (title = ''): string =>
  title.trim().replace(/^["“”'‘’]+([\s\S]*?)["“”'‘’]+$/, '$1').trim() || title.trim();

/** Where a post is read on this site. */
export const postPath = (slug: string) => `/blog/${encodeURIComponent(slug)}/`;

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

const visiblePosts = (posts: ApiPost[], config: BlogConfig) => {
  const hidden = new Set(config.hide ?? []);
  return posts.filter((p) => p?.slug && p.title && !hidden.has(p.slug) && (p.status ?? 'published') === 'published');
};

const newestFirst = (a: ApiPost, b: ApiPost) => +new Date(b.created_at ?? 0) - +new Date(a.created_at ?? 0);

export function toCards(posts: ApiPost[], config: BlogConfig): BlogCard[] {
  const visible = visiblePosts(posts, config);

  let chosen: ApiPost[];
  if (config.mode === 'pick' && config.pick?.length) {
    const bySlug = new Map(visible.map((p) => [p.slug, p]));
    chosen = config.pick.map((slug) => bySlug.get(slug)).filter((p): p is ApiPost => Boolean(p));
  } else {
    chosen = [...visible].sort(newestFirst);
  }

  return chosen.map((p) => ({
    slug: p.slug,
    title: cleanTitle(p.title),
    date: (p.created_at ?? '').slice(0, 10),
    excerpt: excerptOf(p.content),
    minutes: minutesOf(p),
    tags: parseTags(p.tags).slice(0, 3),
    url: postPath(p.slug),
    category: categoryOf({ title: cleanTitle(p.title), tags: parseTags(p.tags), keyword: keywordOf(p.metadata) }),
  }));
}

export function toPosts(posts: ApiPost[], config: BlogConfig): BlogPost[] {
  return [...visiblePosts(posts, config)].sort(newestFirst).map((p) => ({
    slug: p.slug,
    title: cleanTitle(p.title),
    content: p.content ?? '',
    date: p.created_at ?? '',
    updated: p.updated_at ?? p.created_at ?? '',
    excerpt: excerptOf(p.content, 220),
    description: metaDescriptionOf(p.metadata) ?? excerptOf(p.content, 160),
    minutes: minutesOf(p),
    words: p.word_count ?? (p.content ?? '').split(/\s+/).filter(Boolean).length,
    tags: parseTags(p.tags),
    images: imagesFromMetadata(p.metadata),
    keyword: keywordOf(p.metadata),
    category: categoryOf({ title: cleanTitle(p.title), tags: parseTags(p.tags), keyword: keywordOf(p.metadata) }),
  }));
}

const metaObject = (metadata: unknown): Record<string, unknown> => {
  let meta: unknown = metadata;
  if (typeof metadata === 'string') {
    try {
      meta = JSON.parse(metadata);
    } catch {
      return {};
    }
  }
  return meta && typeof meta === 'object' && !Array.isArray(meta) ? (meta as Record<string, unknown>) : {};
};

/** The focus keyword the blog wrote the post for (`focus_keyword`, else `keyword`), or ''. */
export function keywordOf(metadata: unknown): string {
  const meta = metaObject(metadata);
  const value = [meta.focus_keyword, meta.keyword].find((v) => typeof v === 'string' && v.trim());
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
}

/** The post's own meta description from its metadata, when it has a usable one (50+ characters). */
export function metaDescriptionOf(metadata: unknown): string | undefined {
  let meta: unknown = metadata;
  if (typeof metadata === 'string') {
    try {
      meta = JSON.parse(metadata);
    } catch {
      return undefined;
    }
  }
  const value = (meta as { meta_description?: unknown } | null)?.meta_description;
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/\s+/g, ' ').trim();
  return text.length >= 50 ? text.slice(0, 200) : undefined;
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
    category: categoryOf({ title: p.title }),
  }));
}

const PAGE_SIZE = 50;
const MAX_PAGES = 10;

/** Every post the API lists, page by page. Throws if the API can't be read. */
export async function fetchAllPosts(config: BlogConfig, fetcher: typeof fetch = fetch, timeoutMs = 8000): Promise<ApiPost[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const api = config.apiUrl.replace(/\/$/, '');
  const seen = new Map<string, ApiPost>();
  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await fetcher(`${api}/posts?page=${page}&limit=${PAGE_SIZE}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Blog API answered ${res.status}`);
      const data = (await res.json()) as { posts?: ApiPost[] } | ApiPost[];
      const batch = Array.isArray(data) ? data : data.posts ?? [];
      const before = seen.size;
      batch.forEach((p) => p?.slug && !seen.has(p.slug) && seen.set(p.slug, p));
      if (batch.length < PAGE_SIZE || seen.size === before) break;
    }
    return [...seen.values()];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCards(
  config: BlogConfig,
  fetcher: typeof fetch = fetch,
  timeoutMs = 8000,
): Promise<{ cards: BlogCard[]; live: boolean }> {
  try {
    return { cards: toCards(await fetchAllPosts(config, fetcher, timeoutMs), config), live: true };
  } catch {
    return { cards: fallbackCards(config), live: false };
  }
}

export async function fetchPosts(
  config: BlogConfig,
  fetcher: typeof fetch = fetch,
  timeoutMs = 15000,
): Promise<{ posts: BlogPost[]; live: boolean }> {
  try {
    return { posts: toPosts(await fetchAllPosts(config, fetcher, timeoutMs), config), live: true };
  } catch (error) {
    console.warn(`[blog] Could not read posts for the reading pages: ${(error as Error).message}`);
    return { posts: [], live: false };
  }
}
