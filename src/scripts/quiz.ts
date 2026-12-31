import { record } from '../lib/practice';
import { track } from './analytics';
import { today, touchDay, update } from '../lib/progress';

/** One answer locks the question, shows why, and feeds daily practice. */
export function wireQuiz(el: HTMLElement, done?: (right: boolean) => void) {
  const id = el.dataset.quiz!;
  const buttons = [...el.querySelectorAll<HTMLButtonElement>('.opt')];
  for (const b of buttons) {
    b.addEventListener('click', () => {
      if (el.classList.contains('locked')) return;
      const right = 'right' in b.dataset;
      el.classList.add('locked');
      for (const o of buttons) {
        o.disabled = true;
        if ('right' in o.dataset) o.classList.add('right');
      }
      if (!right) b.classList.add('wrong');
      const verdict = el.querySelector<HTMLElement>('.verdict')!;
      verdict.classList.toggle('right', right);
      verdict.querySelector('strong')!.textContent = right ? 'Correct.' : 'Not quite.';
      update((p) => { record(p, id, right, today()); touchDay(p); });
      track('quiz_answer', { question_id: id, correct: right ? 'yes' : 'no', answer: b.querySelector('.letter + span')?.textContent ?? '' });
      done?.(right);
    });
  }
}
