import { getCollection } from 'astro:content';
export async function allLessons() {
  return (await getCollection('lessons')).sort((a, b) => a.data.order - b.data.order);
}
export const fullTitle = (d: { title: string; em: string }) => `${d.title} ${d.em}`;
