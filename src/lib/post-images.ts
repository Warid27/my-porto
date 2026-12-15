/**
 * Photos for blog posts. The blog's pipeline (Warid27/my-blogs-automation) finds them on
 * Wikimedia Commons, only public domain / CC0 / CC BY / CC BY-SA, and stores them in the post's
 * metadata with author, licence and a link to the file's Commons page. This file reads them
 * back, keeps only well-formed Commons entries, and builds the credited figures.
 */

export interface PostImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  creator: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
}

/** Hosts Wikimedia Commons serves files and thumbnails from. */
const IMAGE_HOSTS = ['upload.wikimedia.org', 'thumb.wikimedia.org'];

const httpsOn = (value: unknown, hosts?: string | string[]): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (!hosts || ([] as string[]).concat(hosts).includes(url.hostname));
  } catch {
    return false;
  }
};

/** Images from a post's `metadata` (a JSON string or an object). Bad entries are dropped. */
export function imagesFromMetadata(metadata: unknown): PostImage[] {
  let meta: unknown = metadata;
  if (typeof metadata === 'string') {
    try {
      meta = JSON.parse(metadata);
    } catch {
      return [];
    }
  }
  const list = (meta as { images?: unknown } | null)?.images;
  if (!Array.isArray(list)) return [];
  return list
    .filter((raw): raw is Record<string, any> => !!raw && typeof raw === 'object')
    .filter((raw) => httpsOn(raw.src, IMAGE_HOSTS) && httpsOn(raw.source_url, 'commons.wikimedia.org'))
    .slice(0, 5)
    .map((raw) => ({
      src: raw.src,
      width: Number(raw.width) || 1280,
      height: Number(raw.height) || 853,
      alt: typeof raw.alt === 'string' ? raw.alt : '',
      creator: typeof raw.creator === 'string' && raw.creator ? raw.creator : 'Unknown',
      license: typeof raw.license === 'string' ? raw.license : '',
      licenseUrl: httpsOn(raw.license_url) ? raw.license_url : undefined,
      sourceUrl: raw.source_url,
    }));
}

const THUMB = /\/(\d+)px-([^/]+)$/;

/** The same Commons thumbnail at another of Wikimedia's cached widths. */
export const atWidth = (src: string, width: number) => (THUMB.test(src) ? src.replace(THUMB, `/${width}px-$2`) : src);

export const srcsetOf = (image: PostImage) =>
  THUMB.test(image.src) ? [500, 960, 1280].map((w) => `${atWidth(image.src, w)} ${w}w`).join(', ') : undefined;

const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "Photo: Ana · CC BY-SA 4.0 · Wikimedia Commons", with the licence and the file page linked. */
export function creditHtml(image: PostImage): string {
  const license = image.licenseUrl
    ? `<a href="${esc(image.licenseUrl)}" target="_blank" rel="license noopener">${esc(image.license)}</a>`
    : esc(image.license);
  return `Photo: ${esc(image.creator)} · ${license} · <a href="${esc(image.sourceUrl)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}

export function figureHtml(image: PostImage): string {
  const srcset = srcsetOf(image);
  return (
    `<figure class="jp-figure"><img src="${esc(atWidth(image.src, 960))}"` +
    (srcset ? ` srcset="${esc(srcset)}" sizes="(min-width: 1024px) 46rem, 100vw"` : '') +
    ` width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" loading="lazy" decoding="async">` +
    `<figcaption>${creditHtml(image)}</figcaption></figure>\n`
  );
}

/**
 * Place figures in rendered post HTML before the 3rd and 5th sections (h2), so pictures break
 * up long reading without crowding the opening. A short post gets one before its last section.
 */
export function insertFigures(html: string, figures: string[]): string {
  if (!figures.length) return html;
  const starts: number[] = [];
  const re = /<h2[\s>]/g;
  for (let m = re.exec(html); m; m = re.exec(html)) starts.push(m.index);
  if (starts.length < 2) return html;
  const slots = [starts[2], starts[4]].filter((i): i is number => i !== undefined);
  const last = starts[starts.length - 1];
  if (slots.length < figures.length && !slots.includes(last)) slots.push(last);
  const chosen = slots.slice(0, figures.length).map((at, n) => ({ at, figure: figures[n] }));
  // Insert from the end so earlier positions stay valid.
  return chosen
    .sort((a, b) => b.at - a.at)
    .reduce((out, { at, figure }) => out.slice(0, at) + figure + out.slice(at), html);
}
