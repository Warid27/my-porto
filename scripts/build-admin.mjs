// Builds the admin panel as its own small static site in dist-admin/, served at
// https://admin-web.warid.web.id from the Cloudflare Pages project warid-admin.
// It holds the page, config.yml and the Sveltia CMS build copied from node_modules.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// The package's main entry is npm/index.js; the browser build and its chunks sit in dist beside it.
const cms = join(dirname(require.resolve('@sveltia/cms')), '..', 'dist');
const out = process.env.ADMIN_OUT_DIR || join(root, 'dist-admin');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(join(root, 'admin', 'index.html'), join(out, 'index.html'));
cpSync(join(root, 'admin', 'config.yml'), join(out, 'config.yml'));
cpSync(join(root, 'public', 'favicon.svg'), join(out, 'favicon.svg'));
cpSync(join(cms, 'sveltia-cms.js'), join(out, 'sveltia-cms.js'));
// The chunks folder has a nested assets/ folder that the CMS loads on demand, so copy the whole tree.
// Source maps are left out: they are large and the panel does not need them.
cpSync(join(cms, 'chunks'), join(out, 'chunks'), {
  recursive: true,
  filter: (src) => !src.endsWith('.map'),
});
const chunks = readdirSync(join(out, 'chunks'), { recursive: true }).filter((name) => name.endsWith('.js'));

// Keep the admin out of search engines and out of other sites' frames.
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(
  join(out, '_headers'),
  '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Frame-Options: DENY\n  Referrer-Policy: same-origin\n',
);

console.log(`Built the admin in ${out} with Sveltia CMS and ${chunks.length} chunks`);
