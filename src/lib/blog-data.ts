import config from '../../data/blog.json';
import { fetchCards, type BlogCard, type BlogConfig } from './blog-core';

export const blogConfig = config as BlogConfig & {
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

export const formatPostDate = (iso: string) => {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(+date)
    ? ''
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
