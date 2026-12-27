/** Level badges: what earns one, and which questions its test asks. */
import type { Level } from '../data/curriculum';
import type { Progress } from './progress';

export const TEST_SIZE = 20;
export const PASS_MARK = 16;
export const badgeKey = (level: Level) => `level:${level.toLowerCase()}`;
/** Saved by missions() once every mission in a lab has passed. */
export const labKey = (lab: string) => `lab:${lab}`;

export interface LevelNeeds {
  /** Lessons in the level, published or not. */
  total: number;
  /** The published ones. */
  lessons: string[];
  /** Labs in those lessons that set missions. */
  labs: string[];
}

export type BadgeState = 'coming' | 'locked' | 'ready' | 'earned';

export function standing(level: Level, needs: LevelNeeds, p: Progress) {
  const lessonsDone = needs.lessons.filter((s) => s in p.done).length;
  const labsDone = needs.labs.filter((l) => p.badges.includes(labKey(l))).length;
  const state: BadgeState = p.badges.includes(badgeKey(level)) ? 'earned'
    : needs.lessons.length < needs.total ? 'coming'
    : lessonsDone === needs.total && labsDone === needs.labs.length ? 'ready' : 'locked';
  return { state, lessonsDone, labsDone };
}

/** Takes one question from each lesson in turn, so a test spreads across the level. */
export function pickQuestions(ids: string[], size = TEST_SIZE, rand: () => number = Math.random): string[] {
  const shuffled = <T>(list: T[]) => list.map((v) => [rand(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const byLesson = new Map<string, string[]>();
  for (const id of shuffled(ids)) {
    const lesson = id.split(':')[0]!;
    byLesson.set(lesson, [...(byLesson.get(lesson) ?? []), id]);
  }
  const queues = shuffled([...byLesson.values()]);
  const out: string[] = [];
  for (let round = 0; out.length < Math.min(size, ids.length); round++) {
    for (const q of queues) if (q[round] && out.length < size) out.push(q[round]!);
  }
  return out;
}
