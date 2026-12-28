import { html, onSeg, seg, slider } from '../dom';
import { boxBlur, centroid, make, sobel, threshold, type Img } from '../logic/vision';

const W = 96, H = 64;
/** A bright ball, a dim cup and camera noise (fixed seed, so it is the same every time). */
function scene(bx: number, by: number, noise: number): Img {
  const m = make(W, H);
  let seed = 7;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 50 + (y / H) * 40;
      if (Math.hypot(x - bx, y - by) < 11) v = 215;
      if (x > 8 && x < 22 && y > 36 && y < 56) v = 120;
      if (rand() < noise / 100) v = rand() * 255;
      m.d[y * W + x] = v;
    }
  return m;
}
import { met, tasks } from '../goals/opencv';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <canvas width="${W}" height="${H}" style="image-rendering:pixelated;cursor:crosshair;touch-action:none" tabindex="0" aria-label="Camera image with a ball. Click or use arrow keys to move the ball."></canvas>
    ${seg('cv-view', 'View', [['raw', 'Camera'], ['blur', 'Blur'], ['mask', 'Threshold'], ['edges', 'Edges']], 'raw')}
    ${slider('cv-noise', 'Noise (%)', 0, 25, 1, 8)}
    ${slider('cv-blur', 'Blur radius (window width = 2 × radius + 1)', 0, 3, 1, 1)}
    ${slider('cv-th', 'Threshold', 0, 255, 1, 100)}
    <p class="status" role="status" id="cv-status"></p>`);
  const canvas = $<HTMLCanvasElement>('canvas');
  const ctx = canvas.getContext('2d')!;
  let view = 'raw', bx = 62, by = 28, touched = false;
  const pass = missions(el, 'opencv', tasks);
  const v = (id: string) => Number($<HTMLInputElement>(`#cv-${id}`).value);
  function paint() {
    const raw = scene(bx, by, v('noise'));
    const blur = boxBlur(raw, v('blur'));
    const mask = threshold(blur, v('th'));
    const img = view === 'raw' ? raw : view === 'blur' ? blur : view === 'mask' ? mask : sobel(blur);
    const data = ctx.createImageData(W, H);
    img.d.forEach((g, i) => data.data.set([g, g, g, 255], i * 4));
    ctx.putImageData(data, 0, 0);
    const c = centroid(mask);
    if (c) { ctx.fillStyle = '#3D3BF3'; ctx.fillRect(Math.round(c.x) - 3, Math.round(c.y), 7, 1); ctx.fillRect(Math.round(c.x), Math.round(c.y) - 3, 1, 7); }
    for (const id of ['noise', 'blur', 'th']) $(`#cv-${id}-out`).textContent = String(v(id));
    const status = $('#cv-status');
    const off = c ? Math.hypot(c.x - bx, c.y - by) : Infinity;
    if (touched) met({ noise: v('noise'), blur: v('blur'), off: c ? off : null }).forEach(pass);
    status.className = `status ${off < 2 ? 'good' : 'bad'}`;
    status.textContent = !c ? 'No white pixels: the threshold is above everything in the image.'
      : off < 2 ? `Ball found at x ${c.x.toFixed(0)}, y ${c.y.toFixed(0)}.`
      : `The estimate is ${off.toFixed(0)} px off: other bright pixels are pulling the centre away from the ball.`;
  }
  const move = (x: number, y: number) => { bx = Math.max(11, Math.min(W - 11, x)); by = Math.max(11, Math.min(H - 11, y)); paint(); };
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  });
  canvas.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (d) { e.preventDefault(); move(bx + d[0]!, by + d[1]!); }
  });
  onSeg($('#cv-view'), (x) => { view = x; paint(); });
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  paint();
  touched = true;
}
