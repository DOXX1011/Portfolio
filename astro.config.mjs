import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import sanitize, { defaultSchema } from 'rehype-sanitize';
import mediaPaths from './src/lib/markdown-media.mjs';

const base = process.env.BASE_PATH || '/';
const markdownSchema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, 'figure', 'figcaption'],
  protocols: { ...defaultSchema.protocols, href: ['https', 'mailto'], src: ['https'] },
};
export default defineConfig({
  site: process.env.SITE_URL || 'https://doxx1011.github.io',
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
    rehypePlugins: [[sanitize, markdownSchema], [mediaPaths, base]],
  },
  vite: { plugins: [{ name: 'skip-prebundle', configResolved(config) { for (const part of [config, ...Object.values(config.environments)]) { part.optimizeDeps.noDiscovery = true; part.optimizeDeps.include = []; } } }] },
  devToolbar: { enabled: false },
});

