import { html } from '../dom';
import { FACTORS, joins, lookup, product } from '../logic/transforms';
import { met, tasks } from '../goals/tf-tree';
import { missions } from '../missions';

const label = (f: string) => `T ${f.replace('.', ' ← ')}`;

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p>Press matrices to write a product from left to right. "T a ← b" means: the pose of b as seen from a.</p>
    <div class="seg" role="group" aria-label="Add a matrix">${FACTORS.map((f) => `<button type="button" data-f="${f}">${label(f)}</button>`).join('')}</div>
    <p class="status" id="tft-chain"></p>
    <button class="btn small" type="button" id="tft-undo">Remove the last</button> <button class="btn small" type="button" id="tft-clear">Clear</button>
    <button class="btn small dark" type="button" id="tft-go">Multiply</button>
    <p class="status" role="status" id="tft-status"></p>`);
  let chain: string[] = [];
  const pass = missions(el, 'tf-tree', tasks);
  const paint = () => {
    $('#tft-chain').textContent = chain.length ? chain.map(label).join('  ×  ') : 'No matrices yet.';
    $('#tft-status').textContent = '';
    $('#tft-status').className = 'status';
  };
  el.querySelectorAll<HTMLButtonElement>('button[data-f]').forEach((b) => b.addEventListener('click', () => { if (chain.length < 8) chain.push(b.dataset.f!); paint(); }));
  $('#tft-undo').addEventListener('click', () => { chain.pop(); paint(); });
  $('#tft-clear').addEventListener('click', () => { chain = []; paint(); });
  $('#tft-go').addEventListener('click', () => {
    const out = $('#tft-status');
    if (!chain.length) { out.textContent = 'Add at least one matrix first.'; return; }
    const T = product(chain), a = chain[0]!.split('.')[0]!, b = chain.at(-1)!.split('.')[1]!;
    const x = T[0]![2]!, y = T[1]![2]!;
    const right = lookup(a, b);
    const miss = Math.hypot(x - right[0]![2]!, y - right[1]![2]!);
    out.textContent = `Position (${x.toFixed(3)}, ${y.toFixed(3)}) m. ${joins(chain) ? `The names join up: this is ${b} as seen from ${a}.` : miss < 0.0005 ? 'The names do not join up, although the number happens to be right here.' : `The names do not join up. ${b} seen from ${a} is really ${(100 * miss).toFixed(1)} cm from this.`}`;
    out.className = `status ${joins(chain) ? 'good' : 'bad'}`;
    met({ chain, computed: true }).forEach(pass);
  });
  paint();
}
