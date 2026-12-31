import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('wall robot sketch', () => {
  it('is the same on the lesson page as in hardware/', () => {
    expect(readFileSync('src/content/lessons/what-is-a-robot.mdx', 'utf8')).toContain(readFileSync('hardware/wall-stop/wall-stop.ino', 'utf8').trim());
  });
});
