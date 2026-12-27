import { css, html, onSeg, seg, slider } from '../dom';
import { paramCount, params, rmse, roundTrip } from '../logic/quant';

const signal = Array.from({ length: 120 }, (_, i) => Math.sin(i / 9) * 1.6 + Math.sin(i / 3.3) * 0.5);
import { met, tasks } from '../goals/onnx';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('qz-bits', 'Precision', [['32', '32-bit float'], ['8', '8-bit'], ['4', '4-bit'], ['2', '2-bit']], '8')}
    <canvas width="640" height="220" role="img" aria-label="Original values and their quantised copy"></canvas>
    <p class="readout" id="qz-read"></p>
    ${slider('qz-width', 'Layer width', 32, 1024, 32, 512)}
    ${slider('qz-speed', 'Chip speed (M mult-adds/s)', 5, 500, 5, 100)}
    <p class="status" role="status" id="qz-status"></p>`);
  const ctx = $<HTMLCanvasElement>('canvas').getContext('2d')!;
  let bits = 8;
  function paint() {
    const q = bits === 32 ? signal : roundTrip(signal, bits);
    ctx.clearRect(0, 0, 640, 220);
    const draw = (v: number[], color: string, width: number) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
      v.forEach((y, i) => (i ? ctx.lineTo(10 + i * 5.2, 110 - y * 45) : ctx.moveTo(10, 110 - y * 45)));
      ctx.stroke();
    };
    draw(signal, css('--ink-3'), 5);
    draw(q, css('--orange'), 2);
    const width = Number($<HTMLInputElement>('#qz-width').value), speed = Number($<HTMLInputElement>('#qz-speed').value);
    $('#qz-width-out').textContent = String(width);
    $('#qz-speed-out').textContent = String(speed);
    const layers = [61, width, width / 2, width / 4, 14];
    const n = paramCount(layers);
    const kb = (n * bits) / 8 / 1024;
    const ms = (n / (speed * 1e6)) * 1000;
    const scale = bits === 32 ? '—' : params(signal, bits).scale.toFixed(4);
    $('#qz-read').innerHTML = `scale <b>${scale}</b> · error (RMSE) <b>${rmse(signal, q).toFixed(4)}</b><br>network ${layers.join(' → ')} · <b>${n.toLocaleString('en')}</b> weights · <b>${kb.toFixed(0)} KB</b>`;
    const ok = ms <= 20;
    const status = $('#qz-status');
    status.className = `status ${ok ? 'good' : 'bad'}`;
    status.textContent = `About ${ms.toFixed(2)} ms per decision at this speed. ${ok ? `That leaves ${(20 - ms).toFixed(1)} ms of the 20 ms tick.` : 'That misses the 20 ms tick: the robot would act on stale decisions.'}`;
  }
  onSeg($('#qz-bits'), (v) => { bits = Number(v); paint(); });
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  paint();
  const pass = missions(el, 'onnx', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ bits, width: read('qz-width'), speed: read('qz-speed') }).forEach(pass));
}
