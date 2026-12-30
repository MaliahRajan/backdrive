import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  // GitHub Pages serves a project site from a folder; scripts/base-path.mjs prefixes the links written by hand.
  base: process.env.BASE_PATH || '/',
  vite: { optimizeDeps: { exclude: ['@mujoco/mujoco', 'onnxruntime-web'] } },
  integrations: [mdx()],
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark-default', wrap: false } },
});
