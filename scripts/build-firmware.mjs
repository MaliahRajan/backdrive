// Compiles every lesson-code/<slug>/uno_*.cpp to the .hex the virtual Uno runs, and records what each was built from.
// Needs avr-gcc and avr-libc. The site build does not: the .hex files are committed.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const header = readFileSync('lesson-code/_uno/uno.h', 'utf8');
const dir = mkdtempSync(join(tmpdir(), 'uno-'));
const hashes = {};
for (const slug of readdirSync('lesson-code').sort()) {
  if (slug.startsWith('_')) continue;
  for (const f of readdirSync(join('lesson-code', slug)).filter((f) => /^uno_.*\.cpp$/.test(f)).sort()) {
    const src = join('lesson-code', slug, f);
    const elf = join(dir, 'a.elf');
    execFileSync('avr-g++', ['-mmcu=atmega328p', '-DF_CPU=16000000UL', '-Os', '-std=gnu++14', '-Wall', '-Werror', '-Wno-unused-function',
      '-ffunction-sections', '-fdata-sections', '-Wl,--gc-sections', '-Ilesson-code/_uno', src, '-o', elf], { stdio: 'inherit' });
    execFileSync('avr-objcopy', ['-O', 'ihex', '-R', '.eeprom', elf, src.replace(/\.cpp$/, '.hex')]);
    hashes[`${slug}/${f}`] = createHash('sha256').update(header).update(readFileSync(src)).digest('hex');
  }
}
rmSync(dir, { recursive: true });
writeFileSync('lesson-code/_uno/hashes.json', `${JSON.stringify(hashes, null, 2)}\n`);
console.log(`${Object.keys(hashes).length} programs built`);
