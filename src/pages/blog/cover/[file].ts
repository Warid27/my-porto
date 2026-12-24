// /blog/cover/<slug>.jpg (1200x630) and /blog/cover/<slug>-600.jpg: each post's designed cover
// card, drawn at build from the post's picture, topic and title. Used for link previews,
// structured data and the post lists.
import type { APIRoute } from 'astro';
import site from '../../../../data/site.json';
import { buildTimePosts } from '../../../lib/blog-data';
import { atWidth } from '../../../lib/post-images';
import { renderPostCover, TOPIC_INK } from '../../../lib/cover-card';
import type { BlogPost } from '../../../lib/blog-core';

export async function getStaticPaths() {
  const { posts } = await buildTimePosts();
  return posts.flatMap((post) => [
    { params: { file: `${post.slug}.jpg` }, props: { post, size: 'large' as const } },
    { params: { file: `${post.slug}-600.jpg` }, props: { post, size: 'small' as const } },
  ]);
}

export const GET: APIRoute = async ({ props }) => {
  const { post, size } = props as { post: BlogPost; size: 'large' | 'small' };
  const cover = post.images[0];
  const card = await renderPostCover(post.slug, {
    title: post.title,
    category: post.category.label,
    accent: TOPIC_INK[post.category.id],
    meta: `${post.minutes} menit baca`,
    author: site.name,
    site: new URL(site.domain).host,
    // Commons serves only its standard thumbnail widths (500, 960, 1280...).
    imageSrc: cover ? atWidth(cover.src, 960) : undefined,
  });
  return new Response(size === 'small' ? card.small : card.large, { headers: { 'Content-Type': 'image/jpeg' } });
};
