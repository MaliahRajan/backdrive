import { html, onSeg, seg, slider } from '../dom';
import { shift, type Policy } from '../logic/arm-recover';
import { met, tasks, type RecoverState } from '../goals/arm-recover';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('armr-check', 'Checks', [['none', 'No checks'], ['width', 'Width after closing'], ['both', 'Width and after lifting']], 'both')}
    ${seg('armr-recovery', 'When a check fails', [['stop', 'Stop and ask'], ['same', 'Retry the same way'], ['look', 'Look again, then retry']], 'stop')}
    ${slider('armr-limit', 'Retry limit', 0, 5, 1, 0)}
    <button class="btn dark" type="button" id="armr-go">Run 200 jobs</button>
    <div class="draw" id="armr-view"></div><p class="status" role="status" id="armr-status"></p>`);
  const state: RecoverState = { check: 'both', recovery: 'stop', limit: 0, run: false };
  const say = (text: string, cls = '') => { $('#armr-status').textContent = text; $('#armr-status').className = `status ${cls}`; };
  const changed = () => { state.run = false; $('#armr-view').innerHTML = ''; say('Press Run 200 jobs.'); };
  onSeg($('#armr-check'), (v) => { state.check = v as Policy['check']; changed(); });
  onSeg($('#armr-recovery'), (v) => { state.recovery = v as Policy['recovery']; changed(); });
  $<HTMLInputElement>('#armr-limit').addEventListener('input', (e) => {
    state.limit = Number((e.target as HTMLInputElement).value);
    $('#armr-limit-out').textContent = String(state.limit);
    changed();
  });
  changed();
  const pass = missions(el, 'arm-recover', tasks);
  $('#armr-go').addEventListener('click', () => {
    state.run = true;
    const c = shift(state);
    const bars: [string, number][] = [['placed', c.placed], ['needs a person', c.help], ['false “done”', c.falseDone]];
    $('#armr-view').innerHTML = `<svg viewBox="0 0 540 110" role="img" aria-label="${c.placed} placed, ${c.help} need a person, ${c.falseDone} falsely reported done">
      ${bars.map(([name, n], i) => `<text x="120" y="${28 + i * 32}" text-anchor="end">${name}</text><rect class="${i === 2 ? 'soft' : 'box'}" x="130" y="${14 + i * 32}" width="${n * 1.8}" height="20" rx="3"/><text class="dim" x="${138 + n * 1.8}" y="${29 + i * 32}">${n}</text>`).join('')}</svg>`;
    say(`200 jobs, ${c.attempts} grasps. Placed ${c.placed}, needing a person ${c.help}, falsely reported done ${c.falseDone}.`, c.falseDone ? 'bad' : 'good');
    met(state).forEach(pass);
  });
}
