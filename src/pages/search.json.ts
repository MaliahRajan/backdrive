import { getCollection } from 'astro:content';
import { allLessons, fullTitle } from '../lib/lessons';
import { workbench } from '../data/workbench';

export async function GET() {
  const lessons = await allLessons();
  const projects = await getCollection('projects');
  const items = [
    ...lessons.map((l) => ({
      title: fullTitle(l.data), kind: `Lesson ${l.data.order}`, url: `${import.meta.env.BASE_URL}lessons/${l.id}`,
      text: [l.data.summary, l.data.repo?.name, ...l.data.parts.map((p) => p.title), ...l.data.glossary.map((g) => g.term)].join(' '),
    })),
    ...workbench.map((w) => ({ title: w.title, kind: `Workbench ${w.kind.toLowerCase()}`, url: `${import.meta.env.BASE_URL}workbench/${w.id}`, text: w.summary })),
    ...projects.map((p) => ({ title: p.data.title, kind: 'Project', url: `${import.meta.env.BASE_URL}projects/${p.id}`, text: p.data.summary })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
