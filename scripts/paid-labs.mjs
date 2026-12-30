// Which lab source files are used only by paid lessons.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const FREE_PER_MODULE = Number(readFileSync('src/data/curriculum.ts', 'utf8').match(/FREE_PER_MODULE = (\d+)/)[1]);

function freeSlugs() {
  const source = readFileSync('src/data/curriculum.ts', 'utf8');
  return new Set([...source.matchAll(/lessons: \[([\s\S]*?)\] \] \}/g)]
    .flatMap((m) => [...`${m[1]}]`.matchAll(/\['([a-z0-9-]+)',/g)].slice(0, FREE_PER_MODULE).map((x) => x[1])));
}

/** Absolute paths of src/labs files that no free lesson needs. */
export function paidLabFiles() {
  const free = freeSlugs();
  const uses = (id) => readdirSync('src/content/lessons').filter((f) => readFileSync(`src/content/lessons/${f}`, 'utf8').includes(`<Lab id="${id}"`));
  const imports = (file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+)'/g)]
    .map((m) => resolve(file, '..', `${m[1]}.ts`)).filter(existsSync);
  const all = new Set();
  const open = new Set();
  // Files a lab pulls in as text (the virtual board's programs) end up inside its chunk, so they count too.
  const raw = (file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+)\?raw'/g)].map((m) => `${resolve(file, '..', m[1])}?raw`);
  const walk = (file, into) => {
    if (into.has(file)) return;
    into.add(file);
    raw(file).forEach((f) => into.add(f));
    imports(file).forEach((f) => walk(f, into));
  };
  for (const f of readdirSync('src/labs/ui')) {
    const file = resolve('src/labs/ui', f);
    const lessons = uses(f.replace(/\.ts$/, ''));
    walk(file, all);
    // A lab no lesson uses stays public: nothing is known to sell it.
    if (!lessons.length || lessons.some((l) => free.has(l.replace(/\.mdx$/, '')))) walk(file, open);
  }
  // Whatever the site itself imports (the Duck Lab, drills) stays public too.
  const labs = resolve('src/labs');
  for (const f of readdirSync('src', { recursive: true })) {
    const file = resolve('src', f);
    if (file.startsWith(labs) || !/\.(astro|ts)$/.test(file)) continue;
    for (const m of readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']*labs\/[^']+)'/g)) {
      const used = resolve(file, '..', `${m[1]}.ts`);
      if (existsSync(used)) walk(used, open);
    }
  }
  // Shared site code (saved progress, say) is never paid, whichever lab imports it.
  return new Set([...all].filter((f) => !open.has(f) && (f.startsWith(`${labs}/`) || f.endsWith('?raw'))));
}
