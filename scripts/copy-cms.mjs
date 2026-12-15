// Copies the Sveltia CMS build from node_modules into public/admin, so /admin loads it from
// this site instead of a CDN. The copied files are ignored by git and rebuilt on every build.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
// The package's main entry is npm/index.js; the browser build and its chunks sit in dist beside it.
const dist = join(dirname(require.resolve('@sveltia/cms')), '..', 'dist');
const out = new URL('../public/admin/', import.meta.url).pathname;

rmSync(join(out, 'chunks'), { recursive: true, force: true });
mkdirSync(join(out, 'chunks'), { recursive: true });
cpSync(join(dist, 'sveltia-cms.js'), join(out, 'sveltia-cms.js'));
const chunks = readdirSync(join(dist, 'chunks')).filter((name) => name.endsWith('.js'));
for (const name of chunks) cpSync(join(dist, 'chunks', name), join(out, 'chunks', name));
console.log(`Copied Sveltia CMS and ${chunks.length} chunks to public/admin`);
