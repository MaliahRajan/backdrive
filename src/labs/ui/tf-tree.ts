import { html } from '../dom';
import { apply, FACTORS, joins, lookup, product, toRoot, type P } from '../logic/transforms';
import { met, tasks } from '../goals/tf-tree';
import { missions } from '../missions';
import { scene } from '../scene';

const label = (f: string) => `T ${f.replace('.', ' ← ')}`;

// The table seen from above, in metres. The hand is 0.15 m along the fore frame.
const X = (p: P) => 110 + p.x * 340;
const Y = (p: P) => 164 - p.y * 340;
const xy = (p: P) => `${X(p).toFixed(1)} ${Y(p).toFixed(1)}`;
const origin = (frame: string): P => apply(toRoot(frame), { x: 0, y: 0 });

/** A dot visits the frames named in the chain, in order; the ring is where the product puts its answer. */
function table(chain: string[], answer?: P) {
  const stops = (chain.length ? chain.flatMap((f) => f.split('.')) : ['table', 'fore', 'camera', 'cup']).map(origin);
  const hand = apply(toRoot('fore'), { x: 0.15, y: 0 }), cup = origin('cup'), camera = origin('camera');
  return (t: number) => {
    const along = (t / 3) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(along)), part = along - i;
    const dot = { x: stops[i]!.x + (stops[i + 1]!.x - stops[i]!.x) * part, y: stops[i]!.y + (stops[i + 1]!.y - stops[i]!.y) * part };
    return `<svg viewBox="0 0 320 180" role="img" aria-label="The arm, camera and cup on the table, seen from above">
      <path class="line" style="stroke-width:6" d="M${xy(origin('table'))}L${xy(origin('fore'))}L${xy(hand)}"/>
      <rect class="soft" x="${X(camera) - 12}" y="${Y(camera) - 8}" width="24" height="16" rx="3"/><circle class="box" cx="${X(cup)}" cy="${Y(cup)}" r="8"/>
      <path class="axis dash" d="M${stops.slice(0, i + 1).concat(dot).map(xy).join('L')}"/>
      ${answer ? `<circle class="accent" cx="${X(answer)}" cy="${Y(answer)}" r="12"/>` : ''}<circle class="fill-accent" cx="${X(dot)}" cy="${Y(dot)}" r="5"/>
      <text class="dim" x="${X(origin('table')) - 8}" y="${Y(origin('table')) + 14}" text-anchor="end">table, upper</text><text class="dim" x="${X(origin('fore')) + 10}" y="${Y(origin('fore')) + 4}">fore</text>
      <text class="dim" x="${X(camera) + 16}" y="${Y(camera) + 4}">camera</text><text class="dim" x="${X(cup) + 14}" y="${Y(cup) + 4}">cup</text></svg>`;
  };
}

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p>Press matrices to write a product from left to right. "T a ← b" means: the pose of b as seen from a.</p>
    <div class="seg" role="group" aria-label="Add a matrix">${FACTORS.map((f) => `<button type="button" data-f="${f}">${label(f)}</button>`).join('')}</div>
    <p class="status" id="tft-chain"></p>
    <button class="btn small" type="button" id="tft-undo">Remove the last</button> <button class="btn small" type="button" id="tft-clear">Clear</button>
    <button class="btn small dark" type="button" id="tft-go">Multiply</button>
    <p class="status" role="status" id="tft-status"></p>`);
  let chain: string[] = [];
  const show = scene(el, el.querySelector('.seg')!);
  const pass = missions(el, 'tf-tree', tasks);
  const paint = () => {
    $('#tft-chain').textContent = chain.length ? chain.map(label).join('  ×  ') : 'No matrices yet.';
    $('#tft-status').textContent = '';
    $('#tft-status').className = 'status';
    show(3, table(chain));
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
    show(3, table(chain, apply(toRoot(a), { x, y })));
    met({ chain, computed: true }).forEach(pass);
  });
  paint();
}
