import config from '../../data/blog.json';
import { fetchCards, fetchPosts, type BlogCard, type BlogConfig, type BlogPost } from './blog-core';

export const blogConfig = {
  ...config,
  // BLOG_API_URL points a local build at another copy of the API (for example a fixture server).
  apiUrl: import.meta.env.BLOG_API_URL || config.apiUrl,
} as BlogConfig & {
  heading: string;
  body: string;
  homeLimit?: number;
  pageLimit?: number;
};

// One request per build, shared by the home page and /blog/.
const pending = new Map<string, Promise<{ cards: BlogCard[]; live: boolean }>>();
export const buildTimeCards = (mode: 'config' | 'latest' = 'config') => {
  if (!pending.has(mode)) pending.set(mode, fetchCards(mode === 'latest' ? { ...blogConfig, mode: 'latest' } : blogConfig));
  return pending.get(mode)!;
};

// Every visible post, newest first, for the reading pages. Read once per build.
let allPosts: Promise<{ posts: BlogPost[]; live: boolean }> | undefined;
export const buildTimePosts = () => (allPosts ??= fetchPosts(blogConfig));

export const formatPostDate = (iso: string) => {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(+date)
    ? ''
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/** "14 Agu 2026", for the Indonesian blog pages. */
export const formatPostDateId = (iso: string) => {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(+date)
    ? ''
    : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
