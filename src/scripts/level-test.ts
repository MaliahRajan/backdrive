import type { Level } from '../data/curriculum';
import { badgeKey, PASS_MARK, pickQuestions, standing } from '../lib/levels';
import { load, touchDay, update } from '../lib/progress';
import { track } from './analytics';
import { wireQuiz } from './quiz';

const root = document.getElementById('test')!;
const start = document.getElementById('lt-start') as HTMLButtonElement | null;
if (start) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const level = root.dataset.level as Level;
  const needs = JSON.parse(root.dataset.needs!);
  const pool = new Map([...document.querySelectorAll<HTMLElement>('#lt-pool [data-q]')].map((e) => [e.dataset.q!, e.firstElementChild as HTMLElement]));
  const next = $<HTMLButtonElement>('lt-next');
  let set: string[] = [], i = 0, score = 0;

  const show = () => {
    const el = pool.get(set[i]!)!.cloneNode(true) as HTMLElement;
    $('lt-stage').replaceChildren(el);
    $('lt-count').textContent = `Question ${i + 1} of ${set.length}`;
    next.hidden = true;
    wireQuiz(el, (right) => {
      if (right) score++;
      next.textContent = i + 1 < set.length ? 'Next question' : 'See result';
      next.hidden = false;
      next.focus();
    });
  };
  const finish = () => {
    const passed = score >= PASS_MARK;
    track('level_test_complete', { level, score, passed: passed ? 'yes' : 'no' });
    if (passed) update((p) => { if (!p.badges.includes(badgeKey(level))) p.badges.push(badgeKey(level)); touchDay(p); });
    $('lt-stage').replaceChildren();
    $('lt-count').textContent = '';
    next.hidden = true;
    const head = $('lt-score');
    head.textContent = `${score} of ${set.length}. ${passed ? `You earned the ${level} badge.` : `You need ${PASS_MARK}. Read the lessons you missed and try again.`}`;
    head.hidden = false;
    head.focus();
    start.textContent = 'Take it again';
    start.hidden = false;
  };

  start.addEventListener('click', () => {
    set = pickQuestions([...pool.keys()]);
    i = 0;
    score = 0;
    start.hidden = true;
    track('level_test_start', { level });
    $('lt-score').hidden = true;
    show();
  });
  next.addEventListener('click', () => (++i < set.length ? show() : finish()));

  const s = standing(level, needs, load());
  if (s.state === 'ready' || s.state === 'earned') start.hidden = false;
  else {
    const blocked = $('lt-blocked');
    blocked.textContent = `Finish the lessons and lab missions first: ${s.lessonsDone} of ${needs.total} lessons done, ${s.labsDone} of ${needs.labs.length} labs passed.`;
    blocked.hidden = false;
  }
}
