import { html, onSeg, seg, slider } from '../dom';
import { BOX_FROM, estimate, matches, type Move, type Rule } from '../logic/see3-flow';
import { met, tasks, type Guess } from '../goals/see3-flow';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="s3f-view"></div>
    ${seg('s3f-guess', 'Which move shifts near and far points alike?', [['turn', 'Turning'], ['side', 'Sliding sideways'], ['forward', 'Driving forward']], '')}
    ${slider('s3f-turn', 'Turn to the right (degrees)', -10, 10, 1, 0)}${slider('s3f-distance', 'Length of the step (m)', 0, 0.9, 0.05, 0.3)}
    ${slider('s3f-direction', 'Direction of the step (0 is ahead, 90 is to the right)', -90, 90, 10, 0)}
    ${seg('s3f-size', 'Size of the world', [['1', 'As drawn'], ['2', 'Twice as large'], ['3', 'Three times']], '1')}
    ${seg('s3f-box', 'A box in the scene', [['no', 'Everything stands still'], ['yes', 'A box moves right and down']], 'no')}
    <p><button class="btn small dark" type="button" id="s3f-take">Take the second picture</button>
    <button class="btn small" type="button" id="s3f-keep">Keep these arrows</button></p>
    ${seg('s3f-rule', 'Score each guessed motion by', [['all', 'The misses of all matches'], ['count', 'How many matches agree']], '')}
    <p><button class="btn small" type="button" id="s3f-estimate">Estimate the motion</button></p>
    <p class="status" role="status" id="s3f-status"></p>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#s3f-${id}`).value);
  let size = 1, box = false, rule: Rule | 'none' = 'none', guess: Guess = 'none', taken = false, kept: Move | null = null;
  const move = (): Move => ({ turn: v('turn'), distance: v('distance'), direction: v('direction'), size, box });
  const paint = (text: string) => {
    const { one, two } = matches(move());
    const X = (x: number) => 320 + x * 0.7, Y = (y: number) => 140 + y * 0.7;
    const marks = one.map(([x, y], i) => {
      const moving = box && i >= BOX_FROM;
      const ring = `<circle cx="${X(x)}" cy="${Y(y)}" r="3" class="${moving ? 'soft' : 'fill-ink'}"/>`;
      return taken ? `${ring}<line class="${moving ? 'second' : 'accent'}" x1="${X(x)}" y1="${Y(y)}" x2="${X(two[i]![0])}" y2="${Y(two[i]![1])}"/>` : ring;
    }).join('');
    const earlier = kept ? matches(kept) : null;
    const faint = earlier ? earlier.one.map(([x, y], i) => `<line class="line" style="opacity:.3;stroke-width:6" x1="${X(x)}" y1="${Y(y)}" x2="${X(earlier.two[i]![0])}" y2="${Y(earlier.two[i]![1])}"/>`).join('') : '';
    $('#s3f-view').innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="The points seen by the camera${taken ? ', each with a line to where it is in the second picture' : ''}">
      <rect x="96" y="2" width="448" height="276" class="axis"/>${faint}${marks}
      <text class="dim" x="320" y="294" text-anchor="middle">dots: first picture. lines: to the second. Box points are orange.${kept ? ' Broad grey: kept.' : ''}</text></svg>`;
    $('#s3f-status').textContent = text;
  };
  const reset = () => { taken = false; paint('Press "Take the second picture".'); };
  for (const id of ['turn', 'distance', 'direction']) $<HTMLInputElement>(`#s3f-${id}`).addEventListener('input', () => { $(`#s3f-${id}-out`).textContent = String(v(id)); reset(); });
  onSeg($('#s3f-guess'), (x) => { guess = x as Guess; reset(); });
  onSeg($('#s3f-size'), (x) => { size = Number(x); reset(); });
  onSeg($('#s3f-box'), (x) => { box = x === 'yes'; reset(); });
  onSeg($('#s3f-rule'), (x) => { rule = x as Rule; });
  const pass = missions(el, 'see3-flow', tasks);
  const check = (estimated: boolean) => met({ ...move(), guess, rule, taken, estimated, kept }).forEach(pass);
  $('#s3f-take').addEventListener('click', () => { taken = true; paint(kept ? 'Second picture taken.' : 'Second picture taken. You can keep these arrows to compare.'); check(false); });
  $('#s3f-keep').addEventListener('click', () => {
    if (!taken) { paint('Take the second picture first.'); return; }
    kept = move();
    paint(`Kept: world size ${kept.size}, step ${kept.distance} m.`);
  });
  $('#s3f-estimate').addEventListener('click', () => {
    if (rule === 'none') { paint('Choose how to score the guesses first.'); return; }
    taken = true;
    const m = move(), { one, two } = matches(m), e = estimate(one, two, rule);
    paint(m.distance === 0
      ? `Estimate: turn ${e.turn} degrees. There was no step, so the direction it reports (${e.direction} degrees) means nothing.`
      : `Estimate: turn ${e.turn} degrees, direction ${e.direction} degrees, ${e.agree} of ${one.length} matches agree. Truth: turn ${m.turn}, direction ${m.direction}. The length of the step cannot be estimated.`);
    check(true);
  });
  reset();
}
