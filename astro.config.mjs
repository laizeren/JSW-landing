import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://laizeren.github.io',
  base: process.env.ASTRO_BASE_PATH || '/JSW-landing',
  output: 'static',
});
