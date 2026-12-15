# Roadmap

Where this portfolio is heading. Items are loosely ordered; nothing here is committed until the entry is moved into a milestone.

## Done — Admin panel

The admin is Sveltia CMS at admin-web.warid.web.id (its own Pages project), a git-based editor: it commits `data/*.json` and project screenshots to `main`, and the existing GitHub Actions deploy rebuilds the site. Sign-in is a GitHub fine-grained token limited to this repository. It costs nothing and needs no backend.

If edits ever need to show up instantly, without a rebuild, the next step is a Pages Function with Cloudflare D1 or KV behind a password set by the owner, with the public pages reading that store at request time. Blog posts already work this way through `functions/api/blog.ts`.

## P1 — SEO & content

- Replace `public/og-image.svg` with a PNG/JPG (Twitter/LinkedIn prefer raster for link previews).
- Make Cloudflare Web Analytics beacon (`beacon.min.js`) async or self-hosted; currently render-blocking.
- Expand content depth on `/` to ≥250 words of meaningful body copy (currently ~134 words).
- Add a 1200×630 brand-aligned OG image and per-page variation for blog posts.

## P2 — Performance & polish

- Inline-SVG project thumbnails are bulky in the initial HTML; move to `/public/thumbnails/*.svg` files so they cache.
- Add explicit `width`/`height` to every `<img>` (currently relying on aspect-ratio CSS).
- Add `apple-touch-icon` (180×180), `theme-color`, PWA manifest.
- Resolve the `lang` mismatch: site is `<html lang="en">` but blog posts are Indonesian. Either flip blog pages to `lang="id"` or add `hreflang` alternates.
- Drop `email-decode.min.js` from Cloudflare if no obfuscated emails are in use.

## P2 — Doc & repo hygiene

- Update `README.md` to reflect Cloudflare Pages deployment (currently claims GitHub Pages).
- Clean up accidental files in repo root (`$null`, `({src`, `a.href)`).
- Decide whether to commit `pnpm-lock.yaml` or stick with `bun.lock` (CI uses bun).
- Add CI step to lint or typecheck if/when Astro typecheck is wired up.
