import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  vite: { optimizeDeps: { exclude: ['@mujoco/mujoco', 'onnxruntime-web'] } },
  integrations: [mdx()],
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark-default', wrap: false } },
});
