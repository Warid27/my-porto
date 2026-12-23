import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import icon from 'astro-icon';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://warid.web.id',
  base: '/',
  output: 'static',
  integrations: [tailwind(), icon(), sitemap()],
  // three.js for the hero's 3D still life is one lazy chunk of about 550 kB (140 kB gzipped).
  vite: { build: { chunkSizeWarningLimit: 600 } },
});