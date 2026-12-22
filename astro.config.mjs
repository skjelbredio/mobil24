import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://mobil24.no',
  integrations: [sitemap()],
  trailingSlash: 'ignore',
});
