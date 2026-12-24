// /og/site.jpg and /og/blog.jpg: the link-preview cards for pages without their own picture.
// Social apps don't show SVG previews, so these are drawn as JPEGs at build.
import type { APIRoute } from 'astro';
import site from '../../../data/site.json';
import { renderSiteCard } from '../../lib/cover-card';

const CARDS = {
  'site.jpg': {
    eyebrow: 'Developer portfolio',
    title: site.name,
    body: 'Full-stack web & game developer from Magelang, Indonesia.',
  },
  'blog.jpg': {
    eyebrow: 'Blog',
    title: 'Tulisan & catatan',
    body: 'Artikel berbahasa Indonesia tentang teknologi, AI, karier, dan keseharian.',
  },
} as const;

export function getStaticPaths() {
  return Object.keys(CARDS).map((file) => ({ params: { file } }));
}

export const GET: APIRoute = async ({ params }) => {
  const file = params.file as keyof typeof CARDS;
  const card = await renderSiteCard(file, { ...CARDS[file], site: new URL(site.domain).host });
  return new Response(card.large, { headers: { 'Content-Type': 'image/jpeg' } });
};
