import { html, onSeg, seg } from '../dom';
import { NOISE, result, type Draw } from '../logic/pol-diffuse';
import { met, tasks } from '../goals/pol-diffuse';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">Demonstrations (of 10) that pass left</p>${seg('pd-demos', 'Demonstrations: how many of 10 pass left', [['0', 'none'], ['2', '2'], ['5', '5']], '5')}
    <p class="label">Denoising steps</p>${seg('pd-steps', 'Denoising steps', [['1', '1'], ['2', '2'], ['4', '4'], ['10', '10'], ['50', '50']], '4')}
    <p><button type="button" class="btn small dark" id="pd-go">Denoise 20 samples</button></p>
    <div class="draw" id="pd-view"></div><p class="status" role="status" id="pd-status">Choose, then press the button.</p>`);
  const s: Draw = { left: 5, steps: 4, run: false };
  const Y = (a: number) => 120 - Math.min(Math.max(a, -2), 2) * 50;
  const show = scene(el, $('#pd-view'));
  /** Seen from above. First the numbers are cleaned (hands shift sideways), then every hand drives forward. */
  const hands = (t: number, paths: number[][]) => {
    const X = (a: number) => 160 + Math.min(Math.max(a, -1.8), 1.8) * 80;
    const dots = NOISE.map((noise, i) => {
      const path = paths[i] ?? [noise];
      const at = Math.min(1, t / 2) * (path.length - 1), j = Math.floor(at);
      const a = path[j]! + ((path[j + 1] ?? path[j]!) - path[j]!) * (at - j);
      const go = Math.min(1, Math.max(0, (t - 2) / 1.5));
      // A hand in the band stops against the post.
      const y = Math.abs(a) < 0.5 ? Math.max(162 - go * 140, 88 + (i % 3) * 3) : 162 - go * 140;
      return `<circle class="fill-accent" cx="${X(a).toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`;
    }).join('');
    return `<svg viewBox="0 0 320 180" role="img" aria-label="Twenty hands seen from above, moving towards a post in the middle">
      <circle class="soft" cx="160" cy="70" r="16"/><text class="dim" x="160" y="48" text-anchor="middle">post</text>
      <rect class="box" x="148" y="4" width="24" height="16" rx="3"/>${dots}
      <text class="dim" x="8" y="175">left</text><text class="dim" x="312" y="175" text-anchor="end">right</text>
      <text class="dim" x="312" y="16" text-anchor="end">seen from above</text></svg>`;
  };
  const paint = () => {
    const paths = s.run ? result(s).paths : [];
    show(s.run ? 3.5 : 0.001, (t) => hands(t, paths));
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
  $('#pd-go').addEventListener('click', () => {
    s.run = true;
    const r = result(s);
    paint();
    $('#pd-status').textContent = `Of 20 samples, ${r.left} pass left, ${r.post} hit the post and ${r.right} pass right.`;
    $('#pd-status').className = `status ${r.post ? 'bad' : 'good'}`;
    met(s).forEach(pass);
  });
}
