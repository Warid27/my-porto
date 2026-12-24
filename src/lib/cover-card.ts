/**
 * Designed cover cards for blog posts, drawn at build time: the post's picture (AI illustration
 * or Commons photo) set into a Japandi layout with the topic, the title, the byline and the
 * site's mark. One card is 1200x630, the size link previews (Open Graph, X, WhatsApp) and
 * Google Discover use; the same drawing is also saved at 600px wide for post lists.
 *
 * Build-only (Node): satori lays the card out as SVG, resvg draws it, sharp writes the JPEG.
 */

import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';

export const CARD_W = 1200;
export const CARD_H = 630;

const C = {
  washi: '#F5EFE6',
  card: '#EDE3D5',
  sumi: '#2C2420',
  secondary: '#5E4A40',
  muted: '#6B5549',
  accent: '#9A4F38',
  sakura: '#D4907A',
  moss: '#8B9E7E',
  hair: 'rgba(44,36,32,0.14)',
};

const require = createRequire(import.meta.url);
const fontFile = (pkg: string, file: string) => readFile(require.resolve(`${pkg}/files/${file}`));

let fontsPromise: Promise<Parameters<typeof satori>[1]['fonts']> | null = null;
const fonts = () =>
  (fontsPromise ??= Promise.all([
    fontFile('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-600-normal.woff'),
    fontFile('@fontsource/dm-sans', 'dm-sans-latin-400-normal.woff'),
    fontFile('@fontsource/dm-sans', 'dm-sans-latin-500-normal.woff'),
  ]).then(([serif, sans, sansMedium]) => [
    { name: 'Cormorant Garamond', data: serif, weight: 600 as const, style: 'normal' as const },
    { name: 'DM Sans', data: sans, weight: 400 as const, style: 'normal' as const },
    { name: 'DM Sans', data: sansMedium, weight: 500 as const, style: 'normal' as const },
  ]));

// Minimal hyperscript for satori's element tree.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string | null | false)[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.filter((c) => c !== null && c !== false) },
});

/** Fetch a picture and crop it to the panel, as a JPEG data URI. Null when it can't be read. */
async function panelImage(src: string | undefined, width: number, height: number, timeoutMs = 15000): Promise<string | null> {
  if (!src) return null;
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(timeoutMs), headers: { 'User-Agent': 'warid-web-id-cover-builder/1.0 (https://warid.web.id/)' } });
    if (!res.ok) {
      console.warn(`[covers] ${src} answered ${res.status}; drawing the card without a picture`);
      return null;
    }
    const input = Buffer.from(await res.arrayBuffer());
    const out = await sharp(input)
      .resize(width * 2, height * 2, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${out.toString('base64')}`;
  } catch (error) {
    console.warn(`[covers] Could not read ${src}: ${(error as Error).message}`);
    return null;
  }
}

/** Title size steps by length, so long Indonesian titles still fit in five lines. */
function titleSize(title: string): number {
  const n = title.length;
  if (n <= 40) return 68;
  if (n <= 60) return 60;
  if (n <= 80) return 52;
  if (n <= 100) return 46;
  return 40;
}

function clampTitle(title: string, max = 120): string {
  if (title.length <= max) return title;
  const cut = title.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–—-]$/, '')}…`;
}

/** The ink circle from the site's favicon, open at the top right. */
const enso = (size: number, color: string, width = 3) =>
  ({
    type: 'svg',
    props: {
      width: size,
      height: size,
      viewBox: '0 0 100 100',
      children: [
        {
          type: 'path',
          props: {
            d: 'M 78 22 A 40 40 0 1 0 88 46',
            fill: 'none',
            stroke: color,
            'stroke-width': (width * 100) / size,
            'stroke-linecap': 'round',
          },
        },
      ],
    },
  }) as Node;

export interface CoverInput {
  title: string;
  category: string;
  /** e.g. "8 menit baca". */
  meta?: string;
  author: string;
  site: string;
  imageSrc?: string;
  /** The topic's ink colour (see TOPIC_INK). */
  accent?: string;
}

/** One ink per topic, each dark enough for text on washi (4.5:1 or more). */
export const TOPIC_INK: Record<string, string> = {
  ai: '#9A4F38',
  teknologi: '#3F5873',
  karier: '#5A5482',
  kesehatan: '#4F6B45',
  kuliner: '#94562A',
  'gaya-hidup': '#87486A',
  belajar: '#3F5873',
  catatan: '#6B5549',
};

const IMAGE_W = 500;
const IMAGE_H = CARD_H - 2 * 48;

function postCard(input: CoverInput, image: string | null): Node {
  const title = clampTitle(input.title);
  const size = titleSize(title);
  const ink = input.accent ?? C.accent;

  const picture = image
    ? h(
        'div',
        { position: 'relative', width: IMAGE_W, height: IMAGE_H },
        // A paper sheet behind the picture, offset like a print laid on the desk.
        h('div', { position: 'absolute', left: 18, top: 18, width: IMAGE_W, height: IMAGE_H, background: ink, opacity: 0.22, borderRadius: 6 }),
        {
          type: 'img',
          props: {
            src: image,
            width: IMAGE_W,
            height: IMAGE_H,
            style: { position: 'absolute', left: 0, top: 0, width: IMAGE_W, height: IMAGE_H, borderRadius: 6, objectFit: 'cover' },
          },
        },
      )
    : h(
        'div',
        {
          width: IMAGE_W,
          height: IMAGE_H,
          background: C.card,
          borderRadius: 6,
          alignItems: 'center',
          justifyContent: 'center',
        },
        enso(300, ink, 6),
      );

  return h(
    'div',
    { width: CARD_W, height: CARD_H, background: C.washi, padding: 48, fontFamily: 'DM Sans', color: C.sumi },
    h(
      'div',
      { flexDirection: 'column', width: CARD_W - 2 * 48 - IMAGE_W - 56, marginRight: 56, justifyContent: 'space-between' },
      // Brand row
      h(
        'div',
        { alignItems: 'center', gap: 12, fontSize: 22, fontWeight: 500, color: C.muted, letterSpacing: 0.2 },
        enso(30, C.accent, 3),
        input.site,
      ),
      // Topic + title
      h(
        'div',
        { flexDirection: 'column' },
        h(
          'div',
          { alignItems: 'center', gap: 14, marginBottom: 22, fontSize: 19, fontWeight: 500, color: ink, letterSpacing: 3, textTransform: 'uppercase' },
          h('div', { width: 36, height: 2, background: ink }),
          input.category,
        ),
        h(
          'div',
          {
            fontFamily: 'Cormorant Garamond',
            fontWeight: 600,
            fontSize: size,
            lineHeight: 1.06,
            letterSpacing: -0.5,
            color: C.sumi,
            lineClamp: 5,
          },
          title,
        ),
      ),
      // Byline
      h(
        'div',
        { alignItems: 'center', justifyContent: 'space-between', borderTop: `1.5px solid ${C.hair}`, paddingTop: 20, fontSize: 20, color: C.muted },
        h('div', { fontWeight: 500, color: C.secondary }, input.author),
        input.meta ? h('div', {}, input.meta) : null,
      ),
    ),
    picture,
  );
}

export interface SiteCardInput {
  eyebrow: string;
  title: string;
  body: string;
  site: string;
}

/** The default link preview for pages without their own picture. */
function siteCard(input: SiteCardInput): Node {
  return h(
    'div',
    { width: CARD_W, height: CARD_H, background: C.washi, padding: 72, fontFamily: 'DM Sans', color: C.sumi, position: 'relative' },
    h('div', { position: 'absolute', right: -90, top: 40, opacity: 0.9 }, enso(560, C.sakura, 7)),
    h(
      'div',
      { flexDirection: 'column', justifyContent: 'space-between', width: 760 },
      h('div', { alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 500, color: C.muted }, enso(32, C.accent, 3), input.site),
      h(
        'div',
        { flexDirection: 'column' },
        h(
          'div',
          { alignItems: 'center', gap: 14, marginBottom: 24, fontSize: 20, fontWeight: 500, color: C.accent, letterSpacing: 3, textTransform: 'uppercase' },
          h('div', { width: 36, height: 2, background: C.accent }),
          input.eyebrow,
        ),
        h('div', { fontFamily: 'Cormorant Garamond', fontWeight: 600, fontSize: 84, lineHeight: 1.02, letterSpacing: -1 }, input.title),
        h('div', { marginTop: 24, fontSize: 26, lineHeight: 1.45, color: C.secondary }, input.body),
      ),
    ),
  );
}

async function draw(node: Node): Promise<{ large: Buffer; small: Buffer }> {
  const svg = await satori(node as any, { width: CARD_W, height: CARD_H, fonts: await fonts() });
  const png = (width: number) => new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: false } }).render().asPng();
  const jpeg = (input: Buffer, quality: number) => sharp(input).jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer();
  const [large, small] = await Promise.all([jpeg(png(CARD_W), 84), jpeg(png(600), 80)]);
  return { large, small };
}

const cache = new Map<string, Promise<{ large: Buffer; small: Buffer }>>();

/** The post's cover card, drawn once per build and shared by both sizes. */
export function renderPostCover(key: string, input: CoverInput) {
  if (!cache.has(key)) {
    cache.set(
      key,
      panelImage(input.imageSrc, IMAGE_W, IMAGE_H).then((image) => draw(postCard(input, image))),
    );
  }
  return cache.get(key)!;
}

export function renderSiteCard(key: string, input: SiteCardInput) {
  if (!cache.has(key)) cache.set(key, draw(siteCard(input)));
  return cache.get(key)!;
}
