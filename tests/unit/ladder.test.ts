import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curriculum } from '../../src/data/curriculum';
import { ladder } from '../../src/data/ladder';

const slugs = new Set(curriculum.flatMap((m) => m.lessons.map(([slug]) => slug)));

describe('the ladder', () => {
  it('has twenty steps, each with its own repository', () => {
    expect(ladder).toHaveLength(20);
    expect(new Set(ladder.map((r) => r.repo.url)).size).toBe(20);
  });
  it('points only at lessons and pages that exist', () => {
    for (const r of ladder) {
      expect(r.lessons.length).toBeGreaterThan(0);
      for (const s of r.lessons) expect(slugs, s).toContain(s);
      const [, section, id] = r.tryIt.href.split('/');
      if (section === 'lessons') expect(slugs, r.tryIt.href).toContain(id);
      else if (section === 'projects') expect(existsSync(`src/content/projects/${id}.mdx`), r.tryIt.href).toBe(true);
      else expect(section).toBe('lab');
    }
  });
});
