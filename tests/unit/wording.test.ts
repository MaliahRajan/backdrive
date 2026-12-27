import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEGINNER, PRO, place } from '../../src/data/curriculum';

const dir = 'src/content/lessons';
const lessons = readdirSync(dir).map((f) => ({ slug: f.replace('.mdx', ''), text: readFileSync(`${dir}/${f}`, 'utf8') }));

describe('wording', () => {
  it('gives real lessons a level, and no lesson two', () => {
    expect([...BEGINNER, ...PRO].filter((slug) => !place.has(slug))).toEqual([]);
    expect([...BEGINNER].filter((slug) => PRO.has(slug))).toEqual([]);
  });

  it('never prints a sentence twice in one line', () => {
    const twice = lessons.filter(({ text }) => text.split('\n').some((line) => {
      const sentences = line.split(/(?<=[.!?])\s+/).map((s) => s.replace(/^[\s"-]+|[\s"]+$/g, '')).filter((s) => s.length > 25);
      return new Set(sentences).size < sentences.length;
    }));
    expect(twice.map((l) => l.slug)).toEqual([]);
  });

  it('heads each lesson with a title from the curriculum, or a fuller form of it', () => {
    const off = lessons.filter(({ slug, text }) => {
      const full = `${text.match(/^title: "(.*)"$/m)![1]} ${text.match(/^em: "(.*)"$/m)![1]}`.trim();
      return !full.toLowerCase().endsWith(place.get(slug)!.title.toLowerCase());
    });
    expect(off.map((l) => l.slug)).toEqual([]);
  });

  it('gives each glossary term one definition', () => {
    const defs = new Map<string, Set<string>>();
    for (const { text } of lessons) {
      for (const [, term, def] of text.matchAll(/\{ term: "([^"]+)", def: "((?:[^"\\]|\\.)*)" \}/g)) {
        const key = term!.toLowerCase();
        defs.set(key, (defs.get(key) ?? new Set()).add(def!));
      }
    }
    expect([...defs].filter(([, d]) => d.size > 1).map(([t]) => t)).toEqual([]);
  });

  it('never repeats the last word of a title in italics', () => {
    const doubled = lessons.filter(({ text }) => {
      const title = text.match(/^title: "(.*)"$/m)![1]!;
      const em = text.match(/^em: "(.*)"$/m)![1]!;
      return em !== '' && title.split(' ').at(-1)!.toLowerCase() === em.toLowerCase();
    });
    expect(doubled.map((l) => l.slug)).toEqual([]);
  });
});
