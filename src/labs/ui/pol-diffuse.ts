import { html, onSeg, seg } from '../dom';
import { result, type Draw } from '../logic/pol-diffuse';
import { met, tasks } from '../goals/pol-diffuse';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">Demonstrations (of 10) that pass left</p>${seg('pd-demos', 'Demonstrations: how many of 10 pass left', [['0', 'none'], ['2', '2'], ['5', '5']], '5')}
    <p class="label">Denoising steps</p>${seg('pd-steps', 'Denoising steps', [['1', '1'], ['2', '2'], ['4', '4'], ['10', '10'], ['50', '50']], '4')}
    <p><button type="button" class="btn small dark" id="pd-run">Denoise 20 samples</button></p>
    <div class="draw" id="pd-view"></div><p class="status" role="status" id="pd-status">Choose, then press the button.</p>`);
  const s: Draw = { left: 5, steps: 4, run: false };
  const Y = (a: number) => 120 - Math.min(Math.max(a, -2), 2) * 50;
  const paint = () => {
    const paths = s.run ? result(s).paths : [];
    const X = (i: number) => 50 + (i / s.steps) * 470;
    $('#pd-view').innerHTML = `<svg viewBox="0 0 560 250" role="img" aria-label="Twenty samples going from noise on the left to actions on the right. The shaded band is the post.">
      <rect class="soft" x="50" y="${Y(0.5)}" width="470" height="${Y(-0.5) - Y(0.5)}"/>
      ${[-1, 1].map((a) => `<text class="dim" x="44" y="${Y(a) + 4}" text-anchor="end">${a > 0 ? '+1' : '-1'}</text>`).join('')}
      <text class="dim" x="44" y="${Y(0) + 4}" text-anchor="end">post</text>
      ${paths.map((p) => `<path class="accent" d="${p.map((a, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(a).toFixed(1)}`).join('')}"/><circle class="fill-ink" cx="520" cy="${Y(p[p.length - 1]!).toFixed(1)}" r="3"/>`).join('')}
      <text class="dim" x="50" y="240">noise</text><text class="dim" x="520" y="240" text-anchor="end">action</text>
      <text class="dim" x="520" y="16" text-anchor="end">up: right side, down: left side</text></svg>`;
  };
  const changed = () => { s.run = false; paint(); $('#pd-status').textContent = 'Settings changed. Press the button.'; $('#pd-status').className = 'status'; };
  onSeg($('#pd-demos'), (v) => { s.left = Number(v); changed(); });
  onSeg($('#pd-steps'), (v) => { s.steps = Number(v); changed(); });
  paint();
  const pass = missions(el, 'pol-diffuse', tasks);
  $('#pd-run').addEventListener('click', () => {
    s.run = true;
    const r = result(s);
    paint();
    $('#pd-status').textContent = `Of 20 samples, ${r.left} pass left, ${r.post} hit the post and ${r.right} pass right.`;
    $('#pd-status').className = `status ${r.post ? 'bad' : 'good'}`;
    met(s).forEach(pass);
  });
}
