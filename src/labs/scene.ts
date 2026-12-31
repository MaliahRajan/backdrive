/** The moving picture above a chart: the robot or part doing what the chart plots, over the same seconds.
 *  With reduced motion it shows the last moment as a still picture, and the time slider still works. */
import { reducedMotion } from './dom';

export function scene(el: HTMLElement, before: Element) {
  const box = document.createElement('div');
  box.className = 'scene';
  box.innerHTML = `<div class="draw scene-view"></div>
    <div class="row scene-bar"><button type="button" class="btn small">Play</button><input type="range" min="0" max="1000" value="0" aria-label="Time in the picture"><output></output></div>`;
  before.before(box);
  const view = box.querySelector<HTMLElement>('.scene-view')!, button = box.querySelector('button')!,
    time = box.querySelector('input')!, out = box.querySelector('output')!,
    bar = box.querySelector<HTMLElement>('.scene-bar')!;
  // Watching is not an answer: these controls must not count towards the lab's missions.
  for (const type of ['input', 'click', 'keyup', 'pointerup']) box.addEventListener(type, (e) => e.stopPropagation());

  let seconds = 1, t = 0, draw: (t: number) => string = () => '', frame = 0, last = 0;
  const paint = () => {
    view.innerHTML = draw(t);
    time.value = String(Math.round((t / seconds) * 1000));
    out.textContent = `${t.toFixed(1)} s`;
  };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; button.textContent = 'Play'; };
  const step = (now: number) => {
    if (!el.isConnected) return;
    t = Math.min(seconds, t + Math.min(0.1, (now - last) / 1000));
    last = now;
    paint();
    if (t < seconds) frame = requestAnimationFrame(step); else stop();
  };
  const play = () => {
    stop();
    if (t >= seconds) t = 0;
    button.textContent = 'Pause';
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  button.addEventListener('click', () => (frame ? stop() : play()));
  time.addEventListener('input', () => { stop(); t = (Number(time.value) / 1000) * seconds; paint(); });

  let first = true;
  /** Call whenever the settings change: `draw(t)` returns the SVG at t seconds. A change replays it. */
  return (length: number, next: (t: number) => string) => {
    seconds = length;
    draw = next;
    stop();
    // A picture with nothing to play yet (before the learner runs the lab) has no Play bar.
    bar.hidden = length < 0.01;
    // The page opens still; it moves once the learner changes something.
    if (reducedMotion()) t = seconds; else t = 0;
    if (!first && !reducedMotion()) play(); else paint();
    first = false;
  };
}

/** The value of a sampled run at time t. */
export function at<T extends { t: number }>(trace: T[], t: number): T {
  let lo = 0, hi = trace.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (trace[mid]!.t < t) lo = mid + 1; else hi = mid; }
  return trace[lo]!;
}

const svg = (label: string, body: string) => `<svg viewBox="0 0 320 180" role="img" aria-label="${label}">${body}</svg>`;

/** One joint seen from the side. Angles in radians from level, upwards positive; the dashed arm is the target. */
export function joint(angle: number, target?: number, note = '') {
  const end = (a: number) => [110 + 110 * Math.cos(a), 110 - 110 * Math.sin(a)] as const;
  const [x, y] = end(angle);
  const goal = target === undefined ? '' : (([gx, gy]) => `<line class="line dash" x1="110" y1="110" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}"/>`)(end(target));
  return svg(`An arm at ${angle.toFixed(2)} radians${target === undefined ? '' : `, target ${target.toFixed(2)}`}`, `
    <rect class="soft" x="84" y="118" width="52" height="46" rx="6"/><line class="axis" x1="40" x2="280" y1="164" y2="164"/>${goal}
    <line class="accent" x1="110" y1="110" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke-width:9"/>
    <circle class="box" cx="110" cy="110" r="11"/><circle class="fill-accent" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>
    <text class="dim" x="312" y="20" text-anchor="end">${note}</text>`);
}

/** A small robot on a straight track from `min` to `max`, with a flag at the target. */
export function cart(x: number, min: number, max: number, target?: number, note = '') {
  const X = (v: number) => 30 + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 260;
  const flag = target === undefined ? '' : `<line class="line" x1="${X(target)}" x2="${X(target)}" y1="62" y2="140"/><path class="fill-accent" d="M${X(target)} 62l22 8-22 8z"/>`;
  return svg(`A robot at ${x.toFixed(2)} on a track from ${min} to ${max}${target === undefined ? '' : `, target ${target}`}`, `
    <line class="axis" x1="10" x2="310" y1="140" y2="140"/>${flag}
    <rect class="soft" x="${X(x) - 28}" y="100" width="56" height="26" rx="6"/><circle class="box" cx="${X(x) - 15}" cy="130" r="10"/><circle class="box" cx="${X(x) + 15}" cy="130" r="10"/>
    <text class="dim" x="312" y="20" text-anchor="end">${note}</text>`);
}

/** A motor's shaft seen end on, turned by `turns` revolutions. */
export function wheel(turns: number, note = '') {
  const a = turns * Math.PI * 2;
  const spokes = [0, 1, 2].map((i) => `<line class="line" x1="160" y1="90" x2="${(160 + 64 * Math.cos(a + (i * Math.PI * 2) / 3)).toFixed(1)}" y2="${(90 + 64 * Math.sin(a + (i * Math.PI * 2) / 3)).toFixed(1)}"/>`).join('');
  return svg(`A wheel that has turned ${turns.toFixed(2)} revolutions`, `
    <circle class="box" cx="160" cy="90" r="70"/>${spokes}<circle class="fill-accent" cx="${(160 + 52 * Math.cos(a)).toFixed(1)}" cy="${(90 + 52 * Math.sin(a)).toFixed(1)}" r="8"/>
    <circle class="soft" cx="160" cy="90" r="12"/><text class="dim" x="312" y="20" text-anchor="end">${note}</text>`);
}
