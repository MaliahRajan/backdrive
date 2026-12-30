// After a build for a sub-folder (GitHub Pages), prefix the links that pages write as "/...".
// Astro's own assets already carry the base; scripts use import.meta.env.BASE_URL.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function withBase(html, base) {
  const inside = base.slice(1); // "backdrive/"
  // Only inside tags, so that code shown in a lesson stays as written.
  return html.replace(/<[a-zA-Z][^>]*>/g, (tag) =>
    tag.replace(/(\s(?:href|src)=")\/(?!\/)([^"]*)/g, (all, attr, path) =>
      path.startsWith(inside) || `${path}/` === inside ? all : `${attr}${base}${path}`));
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

if (import.meta.main) {
  const base = process.argv[2];
  if (!/^\/[\w-]+\/$/.test(base ?? '')) throw new Error('usage: node scripts/base-path.mjs /folder/');
  for (const file of walk('dist').filter((f) => f.endsWith('.html'))) writeFileSync(file, withBase(readFileSync(file, 'utf8'), base));
}
