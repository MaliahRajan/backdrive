/** Build-time: what each level asks for, read from the published lessons. */
import { LEVELS, levelOf, placed, type Level } from '../data/curriculum';
import { allLessons } from './lessons';
import type { LevelNeeds } from './levels';

/** A lab counts towards a badge once its code sets missions. */
const sources = import.meta.glob<string>('../labs/ui/*.ts', { query: '?raw', import: 'default', eager: true });
const hasMissions = (lab: string) => /\bmissions\(el,/.test(sources[`../labs/ui/${lab}.ts`] ?? '');

export async function levelNeeds(): Promise<Record<Level, LevelNeeds>> {
  const lessons = await allLessons();
  return Object.fromEntries(LEVELS.map((level) => {
    const out = lessons.filter((l) => levelOf(l.id) === level);
    const labs = out.flatMap((l) => [...(l.body ?? '').matchAll(/<Lab\s+id="([^"]+)"/g)].map((m) => m[1]!));
    return [level, { total: placed.filter((p) => levelOf(p.slug) === level).length, lessons: out.map((l) => l.id), labs: labs.filter(hasMissions) }];
  })) as Record<Level, LevelNeeds>;
}
