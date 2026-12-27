import { getCollection } from 'astro:content';
import { place } from '../data/curriculum';

/** Published lessons in curriculum order, each with its place in the course. */
export async function allLessons() {
  return (await getCollection('lessons'))
    .map((l) => {
      const at = place.get(l.id);
      if (!at) throw new Error(`Lesson ${l.id} is not in src/data/curriculum.ts`);
      return { ...l, data: { ...l.data, order: at.order, n: at.n, module: at.module.id } };
    })
    .sort((a, b) => a.data.order - b.data.order);
}
export const fullTitle = (d: { title: string; em: string }) => `${d.title} ${d.em}`.trim();
