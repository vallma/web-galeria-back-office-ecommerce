import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://espaibarrivell.com',
  integrations: [sitemap({ filter: (page) => !/\/(obres\/gracies|avis-legal|privacitat|galetes)\/?$/.test(page) })],
  output: 'static',
});
