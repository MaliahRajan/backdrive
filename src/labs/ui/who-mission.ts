import { html, onSeg, seg, slider } from '../dom';
import { run, trial, type Mission } from '../logic/who-mission';
import { met, tasks } from '../goals/who-mission';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('who-m-t', 'Detector threshold', 0.3, 0.9, 0.1, 0.5)}${slider('who-m-r', 'Retries after a bad grasp', 0, 3, 1, 0)}
    ${seg('who-m-c', 'Grasp check', [['none', 'No check'], ['any', 'Anything in jaws'], ['width', 'Jaw width matches']], 'any')}
    ${seg('who-m-m', 'Finding home', [['0', 'Count wheel turns'], ['1', 'Look for a marker']], '0')}
    <p class="row"><button class="btn dark small" type="button" id="who-m-go">Run 20 jobs</button></p>
    <div class="draw" id="who-m-view"></div>
    <p class="status" role="status" id="who-m-status">Choose the settings, then press the button.</p>`);
  const show = scene(el, $('#who-m-view'));
  /** One job over four seconds: out, grasp, home. Home is at x = 60; 25 cm short is drawn as 75 px. */
  const picture = (part: number, job: ReturnType<typeof trial> | null, note: string) => {
    const [, , end] = job ?? [null, 0, { holding: null, off: null }];
    const gaveUp = job?.[0] === 'gave up';
    const out = Math.min(1, part / 0.4), back = Math.max(0, (part - 0.6) / 0.4);
    const stop = gaveUp ? 210 : 60 + (end.off ?? 0) * 3;
    const x = back > 0 && !gaveUp ? 210 - (210 - stop) * back : 60 + 150 * out;
    const holding = part > 0.5 ? end.holding : null;
    const thing = (kind: string, cx: number, y: number) => kind === 'mug'
      ? `<rect class="box" x="${cx - 10}" y="${y}" width="20" height="22" rx="3"/><path class="line" d="M${cx + 10} ${y + 5}q9 6 0 12"/>`
      : `<rect class="fill-accent" x="${cx - 7}" y="${y + 8}" width="14" height="14" rx="2"/>`;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A robot with an arm, a block and a mug. ${note}">
      <line class="axis" x1="6" x2="314" y1="150" y2="150"/><path class="line dash" d="M60 150v-70"/><text class="dim" x="60" y="70" text-anchor="middle">home</text>
      ${holding === 'block' ? '' : thing('block', 268, 128)}${holding === 'mug' ? '' : thing('mug', 298, 128)}
      <rect class="soft" x="${(x - 26).toFixed(1)}" y="112" width="52" height="24" rx="5"/><circle class="box" cx="${(x - 14).toFixed(1)}" cy="141" r="9"/><circle class="box" cx="${(x + 14).toFixed(1)}" cy="141" r="9"/>
      <path class="accent" d="M${x.toFixed(1)} 112 L${(x + 18).toFixed(1)} 90 L${(x + 46).toFixed(1)} 104" style="stroke-width:6"/>
      ${holding ? thing(holding, Math.round(x + 46), 100) : ''}
      <text x="312" y="18" text-anchor="end">${note}</text>
      <text class="dim" x="312" y="36" text-anchor="end">${part >= 1 && job ? (gaveUp ? 'gave up and said so' : `${end.holding === null ? 'empty jaws' : `carrying the ${end.holding}`}, ${end.off!.toFixed(0)} cm from home`) : ''}</text></svg>`;
  };
  const park = () => show(0.001, () => picture(0, null, 'waiting'));
  park();
  let check: Mission['check'] = 'any', marker = false;
  const read = (): Mission => ({ threshold: Number($<HTMLInputElement>('#who-m-t').value), retries: Number($<HTMLInputElement>('#who-m-r').value), check, marker });
  const changed = () => {
    $('#who-m-view').innerHTML = '';
    park();
    $('#who-m-status').className = 'status';
    $('#who-m-status').textContent = 'Settings changed. Press the button to run them.';
  };
  for (const id of ['who-m-t', 'who-m-r']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; changed(); });
  onSeg($('#who-m-c'), (v) => { check = v as Mission['check']; changed(); });
  onSeg($('#who-m-m'), (v) => { marker = v === '1'; changed(); });
  const pass = missions(el, 'who-mission', tasks);
  $('#who-m-go').addEventListener('click', () => {
    const s = read(), r = run(s), out = $('#who-m-status');
    const cls = { done: 'soft', 'gave up': 'box', wrong: 'fill-ink' };
    $('#who-m-view').innerHTML = `<svg viewBox="0 0 540 60" role="img" aria-label="${r.count.done} done, ${r.count['gave up']} gave up, ${r.count.wrong} wrong">
      ${r.outcomes.map((o, i) => `<circle class="${cls[o]}" cx="${24 + i * 26}" cy="18" r="9"/>`).join('')}
      <circle class="soft" cx="70" cy="46" r="7"/><text class="dim" x="84" y="50">done</text><circle class="box" cx="190" cy="46" r="7"/><text class="dim" x="204" y="50">gave up</text><circle class="fill-ink" cx="330" cy="46" r="7"/><text class="dim" x="344" y="50">wrong</text></svg>`;
    out.textContent = `Done ${r.count.done}, gave up and said so ${r.count['gave up']}, wrong but reported done ${r.count.wrong}. Average ${r.seconds.toFixed(1)} s.`;
    out.className = `status ${r.count.wrong ? 'bad' : 'good'}`;
    const shown = Math.max(0, r.outcomes.indexOf('wrong'));
    const job = trial(1000 + shown, s);
    show(4, (t) => picture(t / 4, job, `job ${shown + 1} of 20: ${job[0]}`));
    met({ ...s, ran: true }).forEach(pass);
  });
}
