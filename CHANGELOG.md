# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added — project preview videos
- Five projects (Pemiyos, Saga Advisor, BOOMSMEA, Shooter, CHAILLUBOT) now play a short silent loop recorded from their live sites, made with Remotion from real screenshots. Source and frames are in `video/`.
- A loop loads only when its project scrolls into view, pauses when it leaves, and has a Pause preview button. Under reduced motion nothing plays until the button is pressed; the screenshot stays in place underneath.

### Added — project screenshots
- Each project now shows a real screenshot of its live site (captured 2026-12-15 at 1280×800), optimised to WebP by `astro:assets`.
- NUI Hand Tracking keeps a quiet text frame until a screenshot from a device with a webcam is added.
- Crossy Road Three.js now links to its source repo.

### Changed — Japandi refinement (design review against Impeccable)
- Removed the small uppercase labels above every heading; headings now carry each section alone.
- Replaced card grids (skills, timeline, about info, contact links) with hairline-ruled lists, so hierarchy comes from type and space.
- Skills shown all at once, grouped by category, without tabs or filler descriptions; duplicate Three.js entry removed from "Other".
- Projects shown as a typographic index with real descriptions, live and source links; removed the placeholder colour-blob thumbnails.
- Hero leads with the owner's name and a plain statement; removed the pagoda and sakura illustration and the tech marquee.
- Removed AOS and the identical fade on every section; one hero entrance remains and respects reduced motion.
- Raised contrast: body and secondary text now pass 4.5:1, accent text uses a deeper terracotta (5.2:1), body text 16px at weight 400.
- Emoji icons replaced by drawn icons; blog pages and 404 set `lang="id"`.
- Project facts corrected from the live pages: CHAILLUBOT is an AI-tools guide for students, the LKS practice project is the "Shooter" game. Added NUI Hand Tracking.
- README brought up to date (Cloudflare Pages, Bun, Japandi). Open content questions in `docs/content-todo.md`.

### Earlier unreleased

### Added
- SEO infrastructure: per-page `<title>`, canonical URL, Open Graph (with `og:image`), Twitter Card, and JSON-LD (`ProfilePage` / `BlogPosting` with optional `BreadcrumbList`) via `src/layouts/Layout.astro`.
- `@astrojs/sitemap` integration; produces `sitemap-index.xml` and `sitemap-0.xml` on build.
- Custom `src/pages/404.astro` with proper `404` response status and helpful navigation links.
- `public/og-image.svg` (1200×630) used as the default social preview image.
- `public/robots.txt` updated to reference the generated sitemap.
- Font `preconnect` hints for `fonts.googleapis.com` and `fonts.gstatic.com`.
- `BreadcrumbList` JSON-LD on blog index and individual blog posts.
- Restored `src/pages/blog/[slug].astro` (previously empty locally) with proper SEO, `getStaticPaths`, and `ogType="article"`.
- `CHANGELOG.md` and `ROADMAP.md`.
- `docs/rankmyseo.md` — operating notes for the rankmyseo MCP integration.

### Changed
- `src/layouts/Layout.astro` rewritten to support per-page title, canonical, OG/Twitter image, `ogType`, `publishedTime`, and breadcrumbs via typed props.
- `src/pages/blog/index.astro` now emits breadcrumb metadata and a clean page title.
- `astro.config.mjs` registers the sitemap integration.
- `package.json` adds `@astrojs/sitemap@3.2.1` (pinned to the Astro 4.x-compatible release; 3.7.x requires Astro 5).

### Notes
- Live site is on Cloudflare Pages (`warid.web.id`), not GitHub Pages — the deploy workflow and `wrangler.jsonc` already reflect this. README's old GitHub Pages claim is stale (separate doc-cleanup follow-up).
- The SEO P0 fixes resolve the major crawlability problems found in the audit: empty `<title>` on every page, missing sitemap, soft-404 (SPA fallback), and missing `og:image`.

## [0.1.0] — Initial public site

### Added
- Astro.js v4 static portfolio site (neo-brutalism → Japandi redesign).
- Sections: Hero, About, Skills, Timeline, Projects, Contact.
- Blog index + dynamic `[slug].astro` reading from `data/blog.json`.
- Cloudflare Pages Function for contact form (`functions/api/contact.ts`).
- Deploy via GitHub Actions to Cloudflare Pages.
