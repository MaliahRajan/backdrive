import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ title: z.string(), url: z.url(), note: z.string().optional() });

const lessons = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    /** Module and position come from src/data/curriculum.ts. */
    /** Set once the lesson is written to the full standard; scripts/check-lessons.mjs then enforces it. */
    full: z.boolean().default(false),
    /** 2: the shorter standard with a Try it box. See docs/lesson-standard.md. */
    style: z.literal(2).optional(),
    /** The heading is `title` followed by `em` in italic. */
    title: z.string(),
    em: z.string(),
    summary: z.string(),
    minutes: z.number(),
    repo: z.object({ name: z.string(), url: z.url(), license: z.string() }).optional(),
    watch: z.array(z.object({ title: z.string(), url: z.url(), by: z.string(), note: z.string() })).default([]),
    parts: z.array(z.object({ title: z.string(), goal: z.string() })).min(3).max(4),
    remember: z.array(z.string()).min(3),
    recap: z.array(z.object({ head: z.string(), points: z.array(z.string()) })),
    glossary: z.array(z.object({ term: z.string(), def: z.string() })),
    tryIt: z.object({ need: z.array(z.string()), look: z.array(z.string()) }),
    links: z.array(link).min(2),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: z.object({
    /** Left out for a project that stands on its own; it then names its repository itself. */
    lesson: z.string().optional(),
    repo: z.object({ name: z.string(), url: z.url(), license: z.string() }).optional(),
    title: z.string(),
    summary: z.string(),
    time: z.string(),
    needs: z.array(z.string()),
    /** What the reader has at the end, in one sentence. */
    result: z.string(),
    /** Ways to try the idea with nothing to buy. */
    browser: z.array(z.object({ href: z.string(), label: z.string(), what: z.string() })).min(1),
    /** Ids from src/data/parts.ts, for the shop table. */
    parts: z.array(z.string()).default([]),
    done: z.string(),
  }),
});

export const collections = { lessons, projects };
