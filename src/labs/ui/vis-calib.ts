import { html, onSeg, seg, slider } from '../dom';
import { KNOWN, miss, pixel, TRUE_F, TRUE_K1, type Dots, type Guess } from '../logic/vis-calib';
import { met, tasks } from '../goals/vis-calib';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="vk-view"></div>
    ${seg('vk-dots', 'Which dots to use', [['all', 'All over the picture'], ['middle', 'Middle only']], 'all')}
    ${slider('vk-f', 'Focal length f (pixels)', 420, 580, 10, 450)}${slider('vk-k1', 'Distortion k1', -0.5, 0.2, 0.05, -0.15)}
    <p><button class="btn small dark" type="button" id="vk-go">Measure the miss</button></p>
    <p class="status" role="status" id="vk-status"></p>`);
  let dots: Dots = 'all';
  const read = (): Guess => ({ f: Number($<HTMLInputElement>('#vk-f').value), k1: Number($<HTMLInputElement>('#vk-k1').value), dots });
  const paint = (measured: boolean) => {
    const g = read();
    const marks = KNOWN[g.dots].map(([x, y]) => {
      const [u, v] = pixel(x, y, TRUE_F, TRUE_K1), [a, b] = pixel(x, y, g.f, g.k1);
      return `<circle class="fill-ink" cx="${u}" cy="${v}" r="5"/><path class="accent" d="M${a - 8} ${b}h16M${a} ${b - 8}v16"/>`;
    }).join('');
    $('#vk-view').innerHTML = `<svg viewBox="0 0 640 480" role="img" aria-label="Black dots where corners were seen, blue crosses where your camera model puts them">
      <rect class="box" x="1" y="1" width="638" height="478"/>${marks}</svg>`;
    const out = $('#vk-status');
    const e = miss(g);
    out.textContent = measured ? `The miss is ${e.toFixed(2)} pixels on the ${g.dots === 'all' ? 'dots all over the picture' : 'middle dots'}.` : 'Dots: where corners were seen. Crosses: where your numbers put them. Press Measure the miss.';
    out.className = `status ${measured ? (e < 1 ? 'good' : 'bad') : ''}`;
  };
  onSeg($('#vk-dots'), (v) => { dots = v as Dots; paint(false); });
  for (const id of ['vk-f', 'vk-k1']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(false); });
  const pass = missions(el, 'vis-calib', tasks);
  $('#vk-go').addEventListener('click', () => { paint(true); met({ ...read(), measured: true }).forEach(pass); });
  paint(false);
}
