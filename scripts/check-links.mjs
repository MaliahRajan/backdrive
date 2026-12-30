// Every internal link and anchor in dist/ must resolve.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist';
// Pass the folder the site is served from (e.g. /backdrive/) to check a build prefixed by base-path.mjs.
const base = process.argv[2] ?? '/';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(root).filter((f) => f.endsWith('.html'));
const fileFor = (path) => [join(root, path), join(root, path, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
const bad = [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href)) continue;
    let [path, hash] = href.split('#');
    if (path.startsWith('/')) {
      if (!`${path}/`.startsWith(base)) { bad.push(`${page}: ${href} is outside ${base}`); continue; }
      path = `/${path.slice(base.length)}`;
    }
    const file = path ? fileFor(path) : page;
    if (!file) bad.push(`${page}: ${href}`);
    else if (hash && !readFileSync(file, 'utf8').includes(`id="${hash}"`)) bad.push(`${page}: missing #${hash} in ${path || 'same page'}`);
  }
}
console.log(bad.length ? bad.join('\n') : `${pages.length} pages: all internal links resolve`);
process.exit(bad.length ? 1 : 0);
