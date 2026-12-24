/** Where a post's designed cover card is served on this site (drawn at build, see cover-card.ts). */
export const coverPath = (slug: string, size: 'large' | 'small' = 'large') =>
  `/blog/cover/${slug}${size === 'small' ? '-600' : ''}.jpg`;

/** The default link-preview cards drawn at build. */
export const SITE_CARD = '/og/site.jpg';
export const BLOG_CARD = '/og/blog.jpg';
