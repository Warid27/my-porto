# Sinatrya Al Warid — Portfolio

Personal portfolio and blog, live at [warid.web.id](https://warid.web.id).

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Astro 4 (static output) |
| Styling | Tailwind CSS 3 + CSS custom properties in `src/styles/global.css` |
| Look | Japandi: washi background, sumi ink text, one terracotta accent, hairline rules instead of cards |
| Fonts | Cormorant Garamond (display) + DM Sans (text), Google Fonts |
| Icons | astro-icon with Lucide and Simple Icons |
| Contact form | Cloudflare Pages Function (`functions/api/contact.ts`) with Web3Forms and optional Turnstile |
| Package manager | Bun (CI uses `bun install --frozen-lockfile`) |
| Deployment | GitHub Actions → Cloudflare Pages, on every push to `main` |

## Content

All copy lives in `data/*.json`, so most edits need no component changes:

- `site.json` name, navigation, social links
- `hero.json`, `about.json`, `skills.json`, `timeline.json`, `projects.json`, `contact.json`
- `blog.json` blog posts

Open questions about the content are tracked in `docs/content-todo.md`.

## Getting started

```bash
bun install
bun run dev       # http://localhost:4321
bun run build     # outputs to dist/
bun run preview   # preview the build
```

## License

MIT
