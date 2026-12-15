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
| Blog | Posts come from the blog API at `api-blog.warid.web.id` (repo `my-blogs-automation`): read at build, then refreshed in the browser through `functions/api/blog.ts` |
| Admin | Sveltia CMS at [admin-web.warid.web.id](https://admin-web.warid.web.id), its own Pages project (`warid-admin`), which commits to `data/*.json` on `main` |
| Package manager | Bun (CI uses `bun install --frozen-lockfile`) |
| Deployment | GitHub Actions → Cloudflare Pages, on every push to `main` |

## Content

All copy lives in `data/*.json`, so most edits need no component changes:

- `site.json` name, navigation, social links
- `hero.json`, `about.json`, `skills.json`, `timeline.json`, `projects.json`, `contact.json`
- `blog.json` which blog posts show on the home page (picked by slug, or the newest), and which never show

Projects carry a `tier` (`featured` large row, `card`, or `archive` line) and a `category` that the filter buttons use. Screenshots go in `src/assets/projects/`.

Open questions about the content are tracked in `docs/content-todo.md`.

## Getting started

```bash
bun install
bun run dev       # http://localhost:4321
bun run build     # outputs to dist/
bun run preview   # preview the build
```

## Admin panel

Open [admin-web.warid.web.id](https://admin-web.warid.web.id) and sign in with a GitHub fine-grained personal access token:

1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
2. Repository access: only `Warid27/my-porto`. Permissions: Contents, read and write.
3. Paste the token on the admin sign-in screen. It stays in that browser only.

Every save is a commit to `main`, and the deploy workflow publishes it in a minute or two. There is no server or database behind the admin. The admin lives in `admin/`. `scripts/build-admin.mjs` builds it into `dist-admin/` with the CMS files copied from `node_modules/@sveltia/cms`, and the deploy workflow publishes that folder to the `warid-admin` Pages project and connects the subdomain. `warid.web.id/admin` redirects there.

## License

MIT
