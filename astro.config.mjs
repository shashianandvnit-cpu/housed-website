import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.housed.co.in',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
});
