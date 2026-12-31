import { html, slider } from '../dom';
import { detect, signal, smooth } from '../logic/sen-force';
import { picture } from '../est-pictures';
import { scene } from '../scene';
import { met, tasks } from '../goals/sen-force';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('senf-t', 'Threshold (N)', 0.2, 3, 0.1, 1.2)}${slider('senf-w', 'Readings averaged', 1, 30, 1, 1)}
    <div class="row"><button class="btn small" type="button" id="senf-go">Run two seconds</button></div>
    <div class="draw" id="senf-view"></div><p class="status" role="status" id="senf-status"></p>`);
  const t = () => Number($<HTMLInputElement>('#senf-t').value);
  const w = () => Number($<HTMLInputElement>('#senf-w').value);
  const X = (i: number) => 40 + i * 2.6;
  const Y = (v: number) => 180 - Math.max(-0.6, Math.min(3, v)) * 50;
  const draw = (at: number | null) => {
    const path = smooth(signal(), w()).map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    $('#senf-view').innerHTML = `<svg viewBox="0 0 580 240" role="img" aria-label="Force against time with the threshold at ${t().toFixed(1)} newtons">
      ${[0, 1, 2, 3].map((v) => `<line class="axis" x1="40" x2="560" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="34" y="${Y(v) + 4}" text-anchor="end">${v} N</text>`).join('')}
      ${[0, 100, 200].map((i) => `<text class="dim" x="${X(i)}" y="232" text-anchor="middle">${i / 100} s</text>`).join('')}
      <line class="line dash" x1="${X(100)}" x2="${X(100)}" y1="24" y2="212"/><text class="dim" x="${X(100) - 6}" y="20" text-anchor="end">finger arrives</text>
      <line class="second" x1="40" x2="560" y1="${Y(t())}" y2="${Y(t())}"/>
      <path class="accent" d="${path}"/>
      ${at === null || at < 0 ? '' : `<circle class="fill-ink" cx="${X(at)}" cy="${Y(t())}" r="6"/>`}</svg>`;
  };
  const show = scene(el, $('#senf-view'));
  // A finger comes down on a touch pad. The lamp lights when the averaged force first passes the threshold.
  const finger = (seconds: number | null) => {
    const i = seconds === null ? 0 : Math.min(199, Math.floor(seconds * 100));
    const force = seconds === null ? 0 : smooth(signal(), w())[i]!;
    const found = seconds === null ? null : detect(t(), w());
    const lit = found !== null && found.kind !== 'missed' && i >= found.at;
    const tip = seconds === null ? 40 : 40 + Math.min(1, seconds) * 82;
    const jolt = seconds !== null && ((i >= 30 && i < 40) || (i >= 65 && i < 75));
    return picture(`A finger ${i < 100 ? 'on its way to' : 'pressing'} a touch pad; the lamp is ${lit ? 'on' : 'off'}`, `
      <rect class="soft" x="138" y="${(tip - 38).toFixed(1)}" width="24" height="38" rx="11"/>
      <rect class="box" x="90" y="122" width="120" height="16" rx="3"/><line class="axis" x1="60" x2="260" y1="140" y2="140"/>
      <circle class="${lit ? 'fill-accent' : 'box'}" cx="262" cy="50" r="14"/><text class="dim" x="262" y="80" text-anchor="middle">${lit ? (found!.kind === 'false' ? 'false alarm' : 'touch!') : 'lamp off'}</text>
      <text x="8" y="164">force felt: ${Math.max(0, force).toFixed(2)} N</text>${jolt ? '<text class="t-second" x="200" y="164">motor jolt</text>' : ''}`);
  };
  const clear = () => { draw(null); show(0.001, () => finger(null)); $('#senf-status').textContent = 'Blue is the averaged force, orange the threshold. Press “Run two seconds”.'; $('#senf-status').className = 'status'; };
  $<HTMLInputElement>('#senf-t').addEventListener('input', () => { $('#senf-t-out').textContent = t().toFixed(1); clear(); });
  $<HTMLInputElement>('#senf-w').addEventListener('input', () => { $('#senf-w-out').textContent = String(w()); clear(); });
  clear();
  const history: string[] = [];
  const pass = missions(el, 'sen-force', tasks);
  $('#senf-go').addEventListener('click', () => {
    const r = detect(t(), w());
    draw(r.at);
    show(2, finger);
    const out = $('#senf-status');
    out.textContent = r.kind === 'missed' ? 'The averaged force never passed the threshold: the touch was missed.' : r.kind === 'false' ? `False alarm at ${(r.at / 100).toFixed(2)} s, with nothing touching.` : `Touch noticed ${r.delay} ms after the finger arrived.`;
    out.className = `status ${r.kind === 'noticed' ? 'good' : 'bad'}`;
    history.push(`${t()}|${w()}`);
    met({ history }).forEach(pass);
  });
}
