import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.ASTRO_SITE_URL || 'https://jswadvisory.co',
  base: process.env.ASTRO_BASE_PATH || '/JSW-landing',
  output: 'static',
});
