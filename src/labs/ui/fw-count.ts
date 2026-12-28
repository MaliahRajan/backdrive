import { html, onSeg, seg, slider } from '../dom';
import { busy, interrupted, polled, sent } from '../logic/interrupts';
import { met, tasks, type State } from '../goals/fw-count';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const state: State = { method: 'poll', rate: 20, loopMs: 10, isr: 10, ran: false };
  const $ = html(el, `${seg('fwc-method', 'How pulses are noticed', [['poll', 'Polling'], ['irq', 'Interrupt']], 'poll')}
    ${slider('fwc-rate', 'Pulses each second', 10, 2000, 10, 20)}${slider('fwc-loopMs', 'Polling: one look every (ms)', 1, 50, 1, 10)}${slider('fwc-isr', 'Interrupt: handler runs for (µs)', 5, 3000, 5, 10)}
    <div class="seg"><button type="button" id="fwc-run">Count for 1 second</button></div>
    <div class="draw" id="fwc-view"></div><p class="status" role="status" id="fwc-status"></p>`);
  const pass = missions(el, 'fw-count', tasks);
  const reset = () => {
    state.ran = false;
    $('#fwc-view').innerHTML = '';
    const out = $('#fwc-status');
    out.textContent = 'Set up the sensor, then count.';
    out.className = 'status';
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
    met(state).forEach(pass);
  });
  reset();
}
