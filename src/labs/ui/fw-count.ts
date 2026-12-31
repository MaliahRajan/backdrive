import { html, onSeg, seg, slider } from '../dom';
import { busy, interrupted, polled, sent } from '../logic/interrupts';
import { met, tasks, type State } from '../goals/fw-count';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const state: State = { method: 'poll', rate: 20, loopMs: 10, isr: 10, ran: false };
  const $ = html(el, `${seg('fwc-method', 'How pulses are noticed', [['poll', 'Polling'], ['irq', 'Interrupt']], 'poll')}
    ${slider('fwc-rate', 'Pulses each second', 10, 2000, 10, 20)}${slider('fwc-loopMs', 'Polling: one look every (ms)', 1, 50, 1, 10)}${slider('fwc-isr', 'Interrupt: handler runs for (µs)', 5, 3000, 5, 10)}
    <div class="seg"><button type="button" id="fwc-run">Count for 1 second</button></div>
    <div class="draw" id="fwc-view"></div><p class="status" role="status" id="fwc-status"></p>`);
  const pass = missions(el, 'fw-count', tasks);
  const show = scene(el, $('#fwc-view'));
  // One second of the model played over 4 s. The count appears only after counting.
  const picture = () => {
    const real = sent(state.rate), got = state.method === 'poll' ? polled(state) : interrupted(state), ran = state.ran;
    show(4, (t) => {
      const f = t / 4, a = f * (0.5 + state.rate / 500) * Math.PI * 2;
      const marks = Array.from({ length: 6 }, (_, i) => { const b = a + (i * Math.PI) / 3, c = Math.cos(b), d = Math.sin(b);
        return `<line class="accent" x1="${(90 + 40 * c).toFixed(1)}" y1="${(92 + 40 * d).toFixed(1)}" x2="${(90 + 58 * c).toFixed(1)}" y2="${(92 + 58 * d).toFixed(1)}"/>`; }).join('');
      return `<svg viewBox="0 0 320 180" role="img" aria-label="A wheel passing a sensor: ${Math.round(real * f)} pulses sent${ran ? `, ${Math.round(got * f)} counted` : ''}">
        <circle class="box" cx="90" cy="92" r="66"/>${marks}<circle class="soft" cx="90" cy="92" r="10"/><rect class="soft" x="160" y="78" width="30" height="28" rx="4"/>
        <text class="dim" x="175" y="126" text-anchor="middle">sensor</text><text x="212" y="70">sent ${Math.round(real * f)}</text><text x="212" y="100">counted ${ran ? Math.round(got * f) : '?'}</text>
        <text class="dim" x="312" y="172" text-anchor="end">${Math.round(f * 1000)} ms of 1 s</text></svg>`;
    });
  };
  const reset = () => {
    state.ran = false;
    $('#fwc-view').innerHTML = '';
    const out = $('#fwc-status');
    out.textContent = 'Set up the sensor, then count.';
    out.className = 'status';
    picture();
  };
  for (const key of ['rate', 'loopMs', 'isr'] as const) $<HTMLInputElement>(`#fwc-${key}`).addEventListener('input', (e) => {
    state[key] = Number((e.target as HTMLInputElement).value);
    $(`#fwc-${key}-out`).textContent = String(state[key]);
    reset();
  });
  onSeg($('#fwc-method'), (v) => { state.method = v as State['method']; reset(); });
  $('#fwc-run').addEventListener('click', () => {
    state.ran = true;
    const real = sent(state.rate);
    const got = state.method === 'poll' ? polled(state) : interrupted(state);
    const bar = (y: number, label: string, n: number) => `<text x="8" y="${y + 15}">${label}</text><rect class="soft" x="90" y="${y}" width="${(n / real) * 370}" height="22"/><text x="${98 + (n / real) * 370}" y="${y + 16}">${n}</text>`;
    $('#fwc-view').innerHTML = `<svg viewBox="0 0 540 70" role="img" aria-label="Pulses sent ${real}, counted ${got}">${bar(6, 'sent', real)}${bar(38, 'counted', got)}</svg>`;
    const out = $('#fwc-status');
    out.textContent = `Counted ${got} of ${real}.` + (state.method === 'irq' ? ` The handler used ${busy(state)}% of the second.` : '');
    out.className = `status ${got === real ? 'good' : 'bad'}`;
    picture();
    met(state).forEach(pass);
  });
  reset();
}
