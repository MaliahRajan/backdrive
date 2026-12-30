import { expect, it } from 'vitest';
import { withBase } from '../../scripts/base-path.mjs';

it('prefixes root links once and leaves everything else', () => {
  const html = '<a href="/">home</a><a href="/learn#x">learn</a><img src="/img/lab.jpg"><a href="/backdrive/_astro/a.css">a</a><a href="//cdn">c</a><a href="#y">y</a><code>href="/z"</code>';
  expect(withBase(html, '/backdrive/')).toBe(
    '<a href="/backdrive/">home</a><a href="/backdrive/learn#x">learn</a><img src="/backdrive/img/lab.jpg"><a href="/backdrive/_astro/a.css">a</a><a href="//cdn">c</a><a href="#y">y</a><code>href="/z"</code>',
  );
});
