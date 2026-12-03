import { defineConfig } from 'astro/config';
import liveDriveDev from './server/live-drive-dev.mjs';

export default defineConfig({
  site: 'https://laizeren.github.io',
  base: process.env.ASTRO_BASE_PATH || '/JSW-landing',
  output: 'static',
  vite: { plugins: [liveDriveDev()] },
});
