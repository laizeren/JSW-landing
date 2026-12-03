import { defineConfig } from 'astro/config';
import liveDriveDev from './server/live-drive-dev.mjs';

export default defineConfig({
  site: process.env.ASTRO_SITE_URL || 'https://jswadvisory.co',
  base: process.env.ASTRO_BASE_PATH || '/JSW-landing',
  output: 'static',
  vite: { plugins: [liveDriveDev()] },
});
