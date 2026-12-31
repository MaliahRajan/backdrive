import { cable } from '../el-scene';
import { scene } from '../scene';
import { html, onSeg, seg, slider } from '../dom';
import { link, SENT, type Wiring } from '../logic/canbus';
import { met, tasks } from '../goals/bus-diff';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('bd-wire', 'Wiring', [['single', 'One signal wire'], ['flat', 'Pair, lying apart'], ['twisted', 'Twisted pair']], 'single')}
    ${slider('bd-amp', 'Noise picked up (volts)', 0, 6, 0.5, 0.5)}
    <p><button class="btn dark small" type="button" id="bd-send">Send ${SENT.length} bits</button></p>
    <div class="draw" id="bd-view"></div>
    <p class="status" role="status" id="bd-status">Choose the wiring and the noise, then send.</p>`);
  let wiring: Wiring = 'single';
  const amp = () => Number($<HTMLInputElement>('#bd-amp').value);
  const show = scene(el, $('#bd-view'));
  const idle = () => { const [w, a] = [wiring, amp()]; show(2, (t) => cable(w, a, null, t)); };
  const clear = () => {
    idle();
    $('#bd-view').innerHTML = '';
    const out = $('#bd-status');
    out.textContent = 'Choose the wiring and the noise, then send.';
    out.className = 'status';
  };
  onSeg($('#bd-wire'), (v) => { wiring = v as Wiring; clear(); });
  $('#bd-amp').addEventListener('input', () => { $('#bd-amp-out').textContent = String(amp()); clear(); });
  const pass = missions(el, 'bus-diff', tasks);
  idle();
  $('#bd-send').addEventListener('click', () => {
    const { seen, got, errors } = link(wiring, amp());
    const [w, a] = [wiring, amp()];
    show(4, (t) => cable(w, a, errors, t));
    const X = (k: number) => 40 + k * 20;
    const Y = (v: number) => 70 - Math.max(-8, Math.min(8, v)) * 7;
    $('#bd-view').innerHTML = `<svg viewBox="0 0 540 180" role="img" aria-label="What the receiver measures for each bit, above or below its threshold">
      <line class="line dash" x1="30" x2="520" y1="${Y(0)}" y2="${Y(0)}"/><text class="dim" x="30" y="12">Above the dashed threshold reads as 1, below it as 0.</text>
      ${seen.map((v, k) => {
        const bad = got[k] !== SENT[k];
        return `<line class="${bad ? 'second' : 'accent'}" x1="${X(k) + 10}" x2="${X(k) + 10}" y1="${Y(0)}" y2="${Y(v)}"/>
        <text x="${X(k) + 10}" y="145" text-anchor="middle">${SENT[k]}</text><text class="${bad ? 't-second' : ''}" x="${X(k) + 10}" y="163" text-anchor="middle">${got[k]}</text>`;
      }).join('')}
      <text class="dim" x="34" y="145" text-anchor="end">sent</text><text class="dim" x="34" y="163" text-anchor="end">read</text></svg>`;
    const out = $('#bd-status');
    out.textContent = errors ? `${errors} of ${SENT.length} bits read wrongly, shown in orange.` : `All ${SENT.length} bits read correctly.`;
    out.className = `status ${errors ? 'bad' : 'good'}`;
    met({ wiring, amp: amp() }).forEach(pass);
  });
}
