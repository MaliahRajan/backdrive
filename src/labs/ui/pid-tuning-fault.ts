import { html } from '../dom';
import { checks, FAULTS, faultRun } from '../logic/pid-tuning';
import { missions } from '../missions';
import { plot } from '../plot';
import { arm } from '../control-arm';
import { at as sample, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label" id="ptf-head"></p><div class="draw" id="ptf-plot"></div>
    <div class="row" id="ptf-checks"></div><ul class="rows" id="ptf-results" aria-live="polite"></ul>
    <p class="label">What is wrong?</p><div class="choices" id="ptf-answers"></div>
    <p class="status" role="status" id="ptf-status"></p>
    <p><button class="btn dark small" type="button" id="ptf-next" hidden>Next fault</button></p>`);
  const pass = missions(el, 'pid-tuning-fault', [
    { id: 'first', task: 'Find a fault.' },
    { id: 'sharp', task: 'Find one using no more than one measurement, first guess.' },
    { id: 'all', task: 'Find all five in one visit.' },
  ]);
  const found = new Set<string>();
  let at = Math.floor(Math.random() * FAULTS.length), used = new Set<string>(), misses = 0;

  const button = (text: string, onClick: (b: HTMLButtonElement) => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn small';
    b.textContent = text;
    b.addEventListener('click', () => onClick(b));
    return b;
  };
  const animate = scene(el, $('#ptf-plot'));
  function show() {
    const fault = FAULTS[at]!;
    used = new Set(); misses = 0;
    $('#ptf-head').textContent = `Good gains, but something else is wrong. Faults found: ${found.size} of ${FAULTS.length}.`;
    const trace = faultRun(fault.id);
    $('#ptf-plot').innerHTML = plot(trace.filter((_, i) => i % 20 === 0).map((p) => [p.t, p.deg]), { x: [0, 4], y: [-120, 120], target: 30, label: 'Angle reported by the sensor over four seconds, target 30 degrees' });
    animate(4, (t) => arm((sample(trace, t).deg * Math.PI) / 180, Math.PI / 6, 'as the sensor reports it'));
    $('#ptf-results').replaceChildren();
    $('#ptf-status').className = 'status';
    $('#ptf-status').textContent = 'Read the curve, measure what you need, then decide.';
    $('#ptf-next').hidden = true;
    $('#ptf-checks').replaceChildren(...checks(fault.id).map((c) => button(c.name, (b) => {
      used.add(c.id);
      b.disabled = true;
      const li = document.createElement('li');
      li.textContent = c.result;
      $('#ptf-results').append(li);
    })));
    $('#ptf-answers').replaceChildren(...FAULTS.map((f) => button(f.name, (b) => {
      const status = $('#ptf-status');
      if (f.id !== fault.id) {
        misses++;
        b.disabled = true;
        status.className = 'status bad';
        status.textContent = 'Not that one. Look at where the curve starts, how it moves and where it ends.';
        return;
      }
      found.add(f.id);
      status.className = 'status good';
      status.textContent = `Found it. ${fault.why}`;
      $('#ptf-head').textContent = `Faults found: ${found.size} of ${FAULTS.length}.`;
      $('#ptf-answers').querySelectorAll('button').forEach((x) => (x.disabled = true));
      $('#ptf-next').hidden = false;
      pass('first');
      if (!misses && used.size <= 1) pass('sharp');
      if (found.size === FAULTS.length) pass('all');
    })));
  }
  $('#ptf-next').addEventListener('click', () => {
    do at = (at + 1) % FAULTS.length; while (found.size < FAULTS.length && found.has(FAULTS[at]!.id));
    show();
    $('#ptf-checks').querySelector('button')!.focus();
  });
  show();
}
