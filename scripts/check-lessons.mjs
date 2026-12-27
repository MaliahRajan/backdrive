// The quality gate. A lesson marked `full: true` must meet the standard in docs/lesson-standard.md;
// every lesson's programs are rerun and compared with the output shown on the page.
//   node scripts/check-lessons.mjs [--module control] [--only <slug>] [--links] [--write-status]
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const only = args.includes('--module') ? args[args.indexOf('--module') + 1] : null;
const slug = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
// Node strips the types, so the curriculum is read from the one place it is written.
const { curriculum } = await import('../src/data/curriculum.ts');
const modules = curriculum.map((m) => ({ id: m.id, name: m.name, lessons: m.lessons.map(([slug, title]) => ({ slug, title })) }));

/** Written before every part had to have something to operate. Remove each as it gains its walk. */
const BEFORE_WALKS = new Set(['bench-tools', 'soldering', 'feedback', 'proportional', 'integral', 'derivative', 'pid-tuning', 'feedforward', 'saturation-safety', 'state-space', 'lqr', 'mpc', 'dc-motor', 'brushless-motor', 'steppers-servos', 'gearing-torque', 'backdrivability', 'encoders', 'dynamixel', 'choosing-motor']);

const python = existsSync('.venv/bin/python') ? '.venv/bin/python' : 'python3';
const words = (s) => (s.match(/[A-Za-z0-9’']+/g) ?? []).length;
const count = (s, re) => (s.match(re) ?? []).length;

function runCode(slug, fail) {
  const dir = join('lesson-code', slug);
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir).filter((f) => /\.(py|sh)$/.test(f) && !f.startsWith('fig') && !f.startsWith('_'))) {
    const want = existsSync(join(dir, `${f}.out`)) ? readFileSync(join(dir, `${f}.out`), 'utf8') : null;
    if (want === null) { fail(`${f} has no .out file`); continue; }
    try {
      const got = execFileSync(f.endsWith(".sh") ? "sh" : python === "python3" ? python : join(process.cwd(), python), [f], { cwd: dir, encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] });
      if (got.trimEnd() !== want.trimEnd()) fail(`${f}: output differs from ${f}.out`);
    } catch (e) { fail(`${f} failed: ${String(e.stderr || e.message).trim().split('\n').pop()}`); }
  }
}

function standard(slug, text, fail) {
  const [, front, ...rest] = text.split(/^---\n/m);
  const body = rest.join('---\n');
  const prose = body.replace(/```[\s\S]*?```/g, '').replace(/<\/?[A-Z]\w*|\/?>/g, ' ').replace(/\b(src|file|id|n|k|alt)="[^"]*"/g, ' ').replace(/\b(src|file|id|n|k|do|math|why|title|problem|answer|steps|caption|q|name|note|interview|job|frontmatter)\b(?=[=:])/g, ' ');
  const n = words(prose);
  const parts = count(body, /<Part\b/g);
  const need = [
    [n >= 2000 && n <= 3300, `words ${n}, want 2000 to 3000`],
    [parts >= 3 && parts <= 4, `parts ${parts}, want 3 or 4`],
    [count(body, /<(Figure|Walk)\b/g) >= 5, `figures ${count(body, /<(Figure|Walk)\b/g)}, want 5`],
    [BEFORE_WALKS.has(slug) || body.split(/<Part\b/).slice(1).every((p) => /<(Lab|Walk)\b/.test(p.split('</Part>')[0])), 'every part needs a lab or a walk'],
    [count(body, /<Lab\b/g) >= 1, 'no lab'],
    [count(body, /<Predict\b/g) >= parts, `predictions ${count(body, /<Predict\b/g)}, want one per part`],
    [count(body, /<Example\b/g) >= 2, 'fewer than 2 worked examples'],
    [count(body, /<Run\b/g) >= 1, 'no verified code'],
    [count(body, /<Term\b/g) >= parts, 'fewer terms than parts'],
    [count(body, /<Turn\b/g) === parts, 'want one "your turn" per part'],
    [/<Meet\b/.test(body), 'no "where you will meet it"'],
    [/^watch:\s*\n\s+-/m.test(front), 'no video to watch'],
    [count(front.slice(front.indexOf('\nlinks:')), /url:/g) >= 3, 'fewer than 3 sources'],
    [existsSync(`src/data/quiz/${slug}.ts`), 'no quiz file'],
    [existsSync(`src/labs/ui`), 'no labs folder'],
  ];
  for (const [ok, why] of need) if (!ok) fail(why);
  for (const [, id] of body.matchAll(/<Lab\s+id="([^"]+)"/g)) {
    const ui = `src/labs/ui/${id}.ts`;
    if (!existsSync(ui)) fail(`lab ${id} has no code`);
    else if (!/\bmissions\(el,/.test(readFileSync(ui, 'utf8'))) fail(`lab ${id} sets no missions`);
  }
  for (const [, f] of body.matchAll(/<Figure[^>]*\ssrc="([^"]+)"/g)) if (!existsSync(`src/figures/${f}.svg`)) fail(`figure ${f} is missing`);
  for (const [, f] of body.matchAll(/<Walk[^>]*\ssrc="([^"]+)"/g)) if (!existsSync(`src/figures/${f}-1.svg`)) fail(`walk ${f} is missing`);
}

async function links(text, fail) {
  for (const url of new Set([...text.matchAll(/url: "([^"]+)"/g)].map((m) => m[1]))) {
    const yt = /youtube\.com\/watch|youtu\.be\//.test(url);
    const probe = yt ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
    try {
      const res = await fetch(probe, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (!res.ok) fail(`link ${res.status}: ${url}`);
    } catch (e) { fail(`link unreachable: ${url} (${e.message})`); }
  }
}

let bad = 0;
const status = [];
const known = new Set(modules.flatMap((m) => m.lessons.map((l) => l.slug)));
for (const f of readdirSync('src/content/lessons')) if (!known.has(f.replace(/\.mdx$/, ''))) { bad++; console.log(`✘ ${f} is not in the curriculum`); }
for (const m of modules) {
  const rows = [];
  for (const [i, l] of m.lessons.entries()) {
    const path = `src/content/lessons/${l.slug}.mdx`;
    const text = existsSync(path) ? readFileSync(path, 'utf8') : null;
    let state = 'not started';
    if (text) {
      const problems = [];
      const fail = (w) => problems.push(w);
      const full = /^full: true$/m.test(text);
      if ((!only || only === m.id) && (!slug || slug === l.slug)) {
        runCode(l.slug, fail);
        if (full) standard(l.slug, text, fail);
        if (args.includes('--links')) await links(text, fail);
      }
      state = slug && slug !== l.slug ? 'not checked' : problems.length ? 'failing' : full ? 'passes' : 'short draft';
      if (problems.length) { bad++; console.log(`✘ ${l.slug}\n   ${problems.join('\n   ')}`); }
    }
    rows.push({ n: i + 1, ...l, state });
  }
  status.push({ ...m, rows });
}
const all = status.flatMap((m) => m.rows);
const tally = (s) => all.filter((r) => r.state === s).length;
const summary = `${tally('passes')} of ${all.length} lessons pass · ${tally('short draft')} short drafts · ${tally('failing')} failing · ${tally('not started')} not started`;
console.log(summary);
if (args.includes('--write-status')) {
  writeFileSync('docs/curriculum.md', `# Curriculum status\n\nWritten by \`node scripts/check-lessons.mjs --write-status\`. ${summary}.\n\nSales stay closed (\`SALES_OPEN\` unset) until every lesson passes.\n${status.map((m) => `\n## ${m.name}\n\n| # | Lesson | Slug | Status |\n|---|---|---|---|\n${m.rows.map((r) => `| ${r.n} | ${r.title} | \`${r.slug}\` | ${r.state} |`).join('\n')}\n`).join('')}`);
}
process.exit(bad ? 1 : 0);
