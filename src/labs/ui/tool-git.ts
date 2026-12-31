import { html } from '../dom';
import { at, scene } from '../scene';
import { repo, type Action } from '../logic/tool-git';
import { met, tasks } from '../goals/tool-git';
import { missions, onAct } from '../missions';
import { wallBot } from '../toolkit-robot';

const GROUPS: [string, [Action, string][]][] = [
  ['Edit drive.py', [['set20', 'speed 20'], ['set35', 'speed 35'], ['set90', 'speed 90']]],
  ['Save', [['add', 'git add'], ['commit', 'git commit']]],
  ['Branches', [['branch', 'new branch try'], ['main', 'switch to main'], ['try', 'switch to try'], ['merge', 'merge try']]],
  ['Undo', [['restore', 'git restore'], ['revert', 'git revert last']]],
];

export default function mount(el: HTMLElement) {
  const $ = html(el, `${GROUPS.map(([name, items]) => `<div class="seg" role="group" aria-label="${name}">${items.map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('')}</div>`).join('')}
    <div class="seg"><button type="button" data-a="clear">New repository</button></div>
    <div class="draw" id="tg-view"></div><p class="status" role="status" id="tg-status"></p>`);
  let history: Action[] = [], full = false;
  const update = scene(el, $('#tg-view'));
  let shown = 0;
  /** The robot drives at the file's speed, looks twice a second and stops at 30 cm or less. */
  const drive = (speed: number) => {
    const looks = [{ t: 0, gap: 100 }];
    while (looks.at(-1)!.gap > 30) looks.push({ t: looks.length / 2, gap: looks.at(-1)!.gap - speed / 2 });
    const end = looks.at(-1)!;
    update(end.t, (t) => {
      const i = Math.min(looks.length - 2, Math.floor(t * 2));
      const a = at(looks, i / 2), b = at(looks, (i + 1) / 2);
      const gap = a.gap + (b.gap - a.gap) * Math.min(1, t * 2 - i);
      return wallBot(gap, t < end.t ? `drive.py says ${speed} cm/s` : `${speed} cm/s: stopped at ${Math.round(end.gap)} cm`);
    });
  };
  const paint = () => {
    const r = repo(history);
    const gap = Math.min(80, 500 / Math.max(1, r.commits.length - 1));
    const at = (id: number): [number, number] => [30 + id * gap, r.commits[id]!.on === 'main' ? 45 : 115];
    const names = Object.entries(r.tips) as [string, number][];
    $('#tg-view').innerHTML = `<svg viewBox="0 0 560 190" role="img" aria-label="${r.commits.length} commits; on branch ${r.head}; drive.py says ${r.working}">
      ${r.commits.flatMap((c) => c.parents.map((p) => `<line class="line" x1="${at(p)[0]}" y1="${at(p)[1]}" x2="${at(c.id)[0]}" y2="${at(c.id)[1]}"/>`)).join('')}
      ${r.commits.map((c) => `<circle class="${c.id === r.tips[r.head] ? 'soft' : 'box'}" cx="${at(c.id)[0]}" cy="${at(c.id)[1]}" r="11"/><text class="dim" x="${at(c.id)[0]}" y="${at(c.id)[1] + 28}" text-anchor="middle">${c.speed}</text>`).join('')}
      ${names.map(([name, id]) => `<text class="t-accent" x="${at(id)[0]}" y="${at(id)[1] - (name === 'try' && r.tips.main === id ? 32 : 18)}" text-anchor="middle">${name}${name === r.head ? ' *' : ''}</text>`).join('')}
      <text x="10" y="180">file: ${r.working}  |  staged: ${r.staged}  |  last commit: ${r.commits[r.tips[r.head]!]!.speed}</text></svg>`;
    if (r.working !== shown) drive((shown = r.working));
    const out = $('#tg-status');
    out.textContent = full ? 'The drawing was full, so a new repository was started.' : r.note;
    out.className = `status ${/Conflict|refuses|gone|Nothing/.test(r.note) ? 'bad' : ''}`;
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.a!;
    // The drawing has room for a dozen commits.
    full = a !== 'clear' && repo(history).commits.length > 12;
    history = a === 'clear' || full ? [] : [...history, a as Action];
    paint();
  }));
  paint();
  const pass = missions(el, 'tool-git', tasks);
  onAct(el, () => met({ history }).forEach(pass));
}
