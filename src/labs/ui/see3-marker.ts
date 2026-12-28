import { html, onSeg, seg, slider } from '../dom';
import { error, bestDistance, picture, solve, type Setup } from '../logic/see3-marker';
import { met, tasks, type Guess } from '../goals/see3-marker';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="s3m-view"></div>
    ${slider('s3m-z', 'True distance (m)', 0.3, 3, 0.1, 0.8)}${slider('s3m-tilt', 'True tilt (degrees)', -60, 60, 5, 0)}
    ${slider('s3m-noise', 'Error in the found corners (up to, pixels)', 0, 1, 0.1, 0)}${slider('s3m-picture', 'Which picture (changes the corner errors)', 1, 8, 1, 1)}
    ${slider('s3m-printed', 'Printed width (mm); the program is told 100', 85, 115, 5, 100)}
    ${seg('s3m-guess', 'What do you expect to go wrong?', [['fine', 'Nothing much'], ['distance', 'The distance'], ['tilt', 'The way it leans']], '')}
    <p><button class="btn small dark" type="button" id="s3m-go">Take the picture and solve</button></p>
    <p class="status" role="status" id="s3m-status"></p>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#s3m-${id}`).value);
  const read = (): Setup => ({ z: v('z'), tilt: v('tilt'), noise: v('noise'), picture: v('picture'), printed: v('printed') });
  let guess: Guess = 'none';
  const paint = (taken: boolean) => {
    const s = read(), seen = picture(s);
    // The marker is drawn filling the panel, so that its shape shows at any distance.
    const size = Math.max(...seen.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))));
    const shape = seen.map(([x, y]) => `${(110 + (x / size) * 75).toFixed(1)},${(110 + (y / size) * 75).toFixed(1)}`).join(' ');
    let graph = '', text = 'Press the button to solve.';
    if (taken) {
      const fits = solve(s), [best, other] = fits;
      const curve = Array.from({ length: 151 }, (_, i) => error(seen, bestDistance(seen, i - 75).Z, i - 75));
      const top = 1.5;
      const X = (t: number) => 250 + ((t + 75) / 150) * 290, Y = (e: number) => 190 - (Math.min(e, top) / top) * 160;
      graph = `<line class="line" x1="250" x2="540" y1="190" y2="190"/><path class="accent" d="${curve.map((e, i) => `${i ? 'L' : 'M'}${X(i - 75).toFixed(1)} ${Y(e).toFixed(1)}`).join('')}"/>
        <line class="line dash" x1="${X(s.tilt)}" x2="${X(s.tilt)}" y1="30" y2="190"/>
        ${[-60, 0, 60].map((t) => `<text class="dim" x="${X(t)}" y="206" text-anchor="middle">${t}</text>`).join('')}
        <text class="dim" x="250" y="20">misfit (pixels, top ${top}) against tilt tried</text><text class="dim" x="395" y="224" text-anchor="middle">dashed line: the true tilt</text>`;
      if (best) text = `Picture ${s.picture}: marker ${Math.round(2 * size)} pixels across. Best fit: ${best.Z.toFixed(2)} m, tilt ${best.tilt} degrees, misfit ${best.error.toFixed(2)} pixels.${other ? ` Next best dip: ${other.tilt} degrees, misfit ${other.error.toFixed(2)} pixels.` : ' Only one dip.'} Truth: ${s.z} m, ${s.tilt} degrees.`;
    }
    $('#s3m-view').innerHTML = `<svg viewBox="0 0 560 232" role="img" aria-label="The shape of the marker in the picture${taken ? ', and the misfit for every tilt tried' : ''}">
      <polygon class="soft" points="${shape}"/><text class="dim" x="110" y="206" text-anchor="middle">shape seen, enlarged</text>${graph}</svg>`;
    $('#s3m-status').textContent = text;
  };
  for (const id of ['z', 'tilt', 'noise', 'picture', 'printed']) $<HTMLInputElement>(`#s3m-${id}`).addEventListener('input', () => { $(`#s3m-${id}-out`).textContent = String(v(id)); paint(false); });
  onSeg($('#s3m-guess'), (x) => { guess = x as Guess; paint(false); });
  const pass = missions(el, 'see3-marker', tasks);
  $('#s3m-go').addEventListener('click', () => { paint(true); met({ ...read(), guess, taken: true }).forEach(pass); });
  paint(false);
}
