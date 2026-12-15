/**
 * Turns a blog post's Markdown into the HTML for its reading page, at build time.
 *
 * Posts are written by the blog's own pipeline, but they draw on outside sources, so raw HTML
 * in them is dropped, links keep to safe schemes, and images load only over https.
 * Headings get stable ids for the table of contents.
 */
import { Marked, type Tokens } from 'marked';

export interface TocEntry {
  id: string;
  text: string;
  depth: 2 | 3;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) || 'bagian';

const safeHref = (href: string): string | null => {
  const value = href.trim();
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (/^(#|\/(?!\/))/.test(value)) return value;
  return null;
};

export function renderPost(markdown: string, title = ''): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const used = new Map<string, number>();
  const uniqueId = (base: string) => {
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  // Drop front matter and a leading heading that only repeats the title.
  let body = markdown.replace(/^---[\s\S]*?---\s*/, '').trim();
  const firstHeading = body.match(/^#{1,2}\s+(.+)\n/);
  if (firstHeading && slugify(firstHeading[1].replace(/["“”]/g, '')) === slugify(title)) {
    body = body.slice(firstHeading[0].length).trim();
  }

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    walkTokens(token) {
      // The page title is the only h1, so the post's own sections start at h2.
      if (token.type === 'heading' && token.depth === 1) token.depth = 2;
    },
    renderer: {
      heading(this: any, { tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens) as string;
        const text = stripTags(inner).trim();
        const id = uniqueId(slugify(text));
        const level = Math.min(Math.max(depth, 2), 4);
        if (level === 2 || level === 3) toc.push({ id, text, depth: level });
        return `<h${level} id="${id}"><a class="jp-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>\n`;
      },
      link(this: any, { href, title: linkTitle, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens) as string;
        const target = safeHref(href);
        if (!target) return inner;
        const external = /^https?:/i.test(target) && !/^https?:\/\/(www\.)?warid\.web\.id/i.test(target);
        const attrs = external ? ' target="_blank" rel="noopener noreferrer nofollow"' : '';
        const titleAttr = linkTitle ? ` title="${escapeHtml(linkTitle)}"` : '';
        return `<a href="${escapeHtml(target)}"${titleAttr}${attrs}>${inner}</a>`;
      },
      image({ href, title: caption, text }: Tokens.Image) {
        if (!/^https:\/\//i.test(href.trim())) return escapeHtml(text);
        const img = `<img src="${escapeHtml(href.trim())}" alt="${escapeHtml(text)}" loading="lazy" decoding="async">`;
        return caption ? `<figure>${img}<figcaption>${escapeHtml(caption)}</figcaption></figure>` : img;
      },
      html() {
        // Raw HTML in a post is left out rather than run or shown as code.
        return '';
      },
      code({ text, lang }: Tokens.Code) {
        const language = (lang ?? '').match(/^[\w+#-]+/)?.[0] ?? '';
        const label = language ? `<span class="jp-code-lang">${escapeHtml(language)}</span>` : '';
        return `<div class="jp-code">${label}<pre><code${language ? ` class="language-${escapeHtml(language)}"` : ''}>${escapeHtml(text)}</code></pre></div>\n`;
      },
      hr() {
        return '<hr class="jp-break">\n';
      },
    },
  });

  let html = marked.parse(body, { async: false }) as string;
  // Wide tables scroll inside their own box instead of stretching the page on a phone.
  html = html.replace(/<table>/g, '<div class="jp-table" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>');
  return { html, toc };
}
