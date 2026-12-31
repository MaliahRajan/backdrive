import { html, onSeg, seg, slider } from '../dom';
import { take, encode, TRUE, type Method, type Take } from '../logic/sen-noise';
import { picture, sideBot } from '../est-pictures';
import { scene } from '../scene';
import { met, tasks } from '../goals/sen-noise';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('senn-n', 'Readings to take', 1, 50, 1, 1)}
    ${seg('senn-method', 'How to combine them', [['one', 'First reading only'], ['mean', 'Mean'], ['median', 'Median']], 'one')}
    ${seg('senn-wild', 'Wild echoes', [['off', 'No wild echoes'], ['on', 'Wild echoes']], 'off')}
    ${seg('senn-bias', 'Sensor offset', [['off', 'No offset'], ['on', 'Reads 2 cm high']], 'off')}
    <div class="row"><button class="btn small" type="button" id="senn-go">Take readings</button></div>
    <div class="draw" id="senn-view"></div><p class="status" role="status" id="senn-status"></p>`);
  let method: Method = 'one', outliers = false, bias = false;
  const history: string[] = [];
  const n = () => Number($<HTMLInputElement>('#senn-n').value);
  const X = (cm: number) => 30 + (cm - 18) * 15;
  const axis = [20, 30, 40, 46, 50, 54].map((v) => `<line class="axis" x1="${X(v)}" x2="${X(v)}" y1="140" y2="146"/><text class="dim" x="${X(v)}" y="160" text-anchor="middle">${v} cm</text>`).join('');
  const show = scene(el, $('#senn-view'));
  // The robot's sensor is at the left end of the beam. 1 cm is 4.6 units.
  const facing = (reading: number | null, count: number, estimate: number | null) => {
    const end = (cm: number) => (60 + cm * 4.6).toFixed(1);
    return picture(`A robot facing a wall 50 centimetres away${reading === null ? '' : `; reading ${count} says ${reading.toFixed(1)} centimetres`}`, `
      <line class="axis" x1="6" x2="314" y1="140" y2="140"/>${sideBot(38, 140)}
      <line class="line" x1="${end(TRUE)}" x2="${end(TRUE)}" y1="50" y2="140"/><text class="dim" x="${end(TRUE)}" y="42" text-anchor="middle">wall</text>
      ${reading === null ? '' : `<line class="second" x1="60" x2="${end(reading)}" y1="118" y2="118"/><line class="second" x1="${end(reading)}" x2="${end(reading)}" y1="104" y2="132"/><text class="t-second" x="8" y="20">reading ${count}: ${reading.toFixed(1)} cm</text>`}
      ${estimate === null ? '' : `<line class="accent dash" x1="${end(estimate)}" x2="${end(estimate)}" y1="60" y2="140"/><text class="t-accent" x="8" y="170">estimate ${estimate.toFixed(2)} cm</text>`}`);
  };
  const draw = (used: number[], estimate: number | null) => {
    show(used.length ? used.length * 0.12 : 0.001, (t) => {
      const i = Math.min(used.length - 1, Math.floor(t / 0.12));
      return facing(used.length ? used[i]! : null, i + 1, t >= used.length * 0.12 - 1e-9 ? estimate : null);
    });
    const stacks: Record<number, number> = {};
    const dots = used.map((v) => {
      const bin = Math.round(v * 2) / 2, k = (stacks[bin] = (stacks[bin] ?? 0) + 1);
      return `<circle class="fill-ink" cx="${X(bin)}" cy="${140 - k * 6}" r="2.8"/>`;
    }).join('');
    $('#senn-view').innerHTML = `<svg viewBox="0 0 600 170" role="img" aria-label="${estimate === null ? 'No readings yet' : `${used.length} readings; estimate ${estimate.toFixed(2)} cm`}">
      <line class="line" x1="30" x2="580" y1="140" y2="140"/>${axis}${dots}
      <line class="line dash" x1="${X(TRUE)}" x2="${X(TRUE)}" y1="24" y2="140"/><text class="dim" x="${X(TRUE) - 6}" y="18" text-anchor="end">wall: 50 cm</text>
      ${estimate === null ? '' : `<line class="accent" x1="${X(estimate)}" x2="${X(estimate)}" y1="30" y2="140"/><text class="t-accent" x="40" y="38">blue line: estimate ${estimate.toFixed(2)} cm</text>`}</svg>`;
  };
  const clear = () => { draw([], null); $('#senn-status').textContent = 'Press “Take readings”.'; $('#senn-status').className = 'status'; };
  $<HTMLInputElement>('#senn-n').addEventListener('input', () => { $('#senn-n-out').textContent = String(n()); clear(); });
  onSeg($('#senn-method'), (v) => { method = v as Method; clear(); });
  onSeg($('#senn-wild'), (v) => { outliers = v === 'on'; clear(); });
  onSeg($('#senn-bias'), (v) => { bias = v === 'on'; clear(); });
  clear();
  const pass = missions(el, 'sen-noise', tasks);
  $('#senn-go').addEventListener('click', () => {
    const t: Take = { method, n: n(), outliers, bias };
    const { used, estimate, error } = take(t);
    history.push(encode(t));
    draw(used, estimate);
    const out = $('#senn-status');
    out.textContent = `${used.length} reading${used.length === 1 ? '' : 's'} used. Estimate ${estimate.toFixed(2)} cm, which misses by ${Math.abs(error).toFixed(2)} cm.`;
    out.className = `status ${Math.abs(error) <= 0.5 ? 'good' : 'bad'}`;
    met({ history }).forEach(pass);
  });
}
