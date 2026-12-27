import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { paidLabFiles } from './scripts/paid-labs.mjs';

const paid = paidLabFiles();

export default defineConfig({
  vite: {
    optimizeDeps: { exclude: ['@mujoco/mujoco', 'onnxruntime-web'] },
    // Only the browser build is changed: Astro owns the server build's file names.
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              // A chunk made only of paid lab code goes where the Worker asks for Pro.
              chunkFileNames: (chunk) =>
                chunk.moduleIds.length && chunk.moduleIds.every((id) => paid.has(id)) ? '_astro/pro/[name].[hash].js' : '_astro/[name].[hash].js',
            },
          },
        },
      },
    },
  },
  integrations: [mdx()],
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'github-dark-default', wrap: false } },
});
