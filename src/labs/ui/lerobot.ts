import { css, html } from '../dom';
import { nearest, resample, rollout, samples, type Pt } from '../logic/imitate';
import { met, tasks } from '../goals/lerobot';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <canvas width="640" height="360" style="touch-action:none;cursor:crosshair" aria-label="Drawing area. Drag from the green start dot to the blue goal ring to record a demonstration."></canvas>
    <div class="row">
      <button class="btn small" type="button" id="im-example">Add an example demo</button>
      <button class="btn small" type="button" id="im-recovery">Add an off-course demo</button>
      <button class="btn dark small" type="button" id="im-run">Run the policy</button>
      <button class="btn small" type="button" id="im-push" aria-pressed="false">Start it off course</button>
      <button class="btn small" type="button" id="im-clear">Clear</button>
    </div>
    <p class="status" role="status" id="im-status">Draw from the green dot to the blue ring, a few times.</p>`);
  const canvas = $<HTMLCanvasElement>('canvas');
  const ctx = canvas.getContext('2d')!;
  const start = { x: 70, y: 290 }, goal = { x: 570, y: 80 };
  const off = { x: start.x + 90, y: start.y + 40 };
  let demos: Pt[][] = [], run: Pt[] = [], stroke: Pt[] | null = null, pushed = false;
  const pass = missions(el, 'lerobot', tasks);

  const show = scene(el, canvas);
  /** A lifted curve from a point to the goal, as a demonstrator might drive it. */
  const curve = (from: Pt, lift: number): Pt[] => Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    return { x: from.x + (goal.x - from.x) * t, y: from.y + (goal.y - from.y) * t - Math.sin(Math.PI * t) * lift };
  });
  /** The robot driving the policy's run, or else the last demonstration. The picture is the drawing at half size. */
  const drive = () => {
    const demo = demos.at(-1);
    const path = run.length > 1 ? run : demo ?? resample(curve(start, 40), 8);
    const note = run.length > 1 ? 'the policy driving' : demo ? 'your demonstrator driving' : 'an example demonstration';
    const trails = demos.map((d) => `<path class="axis" d="${d.map((p, i) => `${i ? 'L' : 'M'}${p.x / 2} ${p.y / 2}`).join('')}"/>`).join('');
    show(path.length * 0.04, (t) => {
      const i = Math.min(path.length - 1, Math.round(t / 0.04));
      const p = path[i]!, a = path[Math.max(0, i - 1)]!, b = path[Math.min(path.length - 1, i + 1)]!;
      const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return `<svg viewBox="0 0 320 180" role="img" aria-label="A small robot driving from the start dot towards the goal ring">
        ${trails}<circle class="soft" cx="${goal.x / 2}" cy="${goal.y / 2}" r="12"/><circle class="fill-ink" cx="${start.x / 2}" cy="${start.y / 2}" r="4"/>
        ${i ? `<path class="accent" d="${path.slice(0, i + 1).map((q, j) => `${j ? 'L' : 'M'}${q.x / 2} ${q.y / 2}`).join('')}"/>` : ''}
        <g transform="translate(${p.x / 2} ${p.y / 2}) rotate(${turn.toFixed(0)})"><rect class="box" x="-10" y="-7" width="20" height="14" rx="3"/>
          <rect class="fill-ink" x="-8" y="-11" width="12" height="4"/><rect class="fill-ink" x="-8" y="7" width="12" height="4"/><circle class="fill-accent" cx="6" cy="0" r="3"/></g>
        <text class="dim" x="314" y="172" text-anchor="end">${note}</text></svg>`;
    });
  };
  function line(path: Pt[], color: string, width: number) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, 640, 360);
    for (const d of demos) line(d, css('--ink-3'), 3);
    if (stroke) line(stroke, css('--ink'), 3);
    line(run, '#3D3BF3', 4);
    ctx.fillStyle = '#23885A'; ctx.beginPath(); ctx.arc(start.x, start.y, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3D3BF3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(goal.x, goal.y, 20, 0, 7); ctx.stroke();
  }
  const say = (text: string, cls = '') => { const s = $('#im-status'); s.textContent = text; s.className = `status ${cls}`; };
  const pos = (e: PointerEvent): Pt => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 640, y: ((e.clientY - r.top) / r.height) * 360 };
  };
  const addDemo = (path: Pt[]) => {
    const d = resample(path, 8);
    if (d.length < 5) return;
    demos.push(d);
    run = [];
    drive();
    say(`${demos.length} demonstration${demos.length > 1 ? 's' : ''} recorded: ${samples(demos).length} state and action pairs.`);
  };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); stroke = [pos(e)]; });
  canvas.addEventListener('pointermove', (e) => { if (stroke) { stroke.push(pos(e)); draw(); } });
  canvas.addEventListener('pointerup', () => { if (stroke) addDemo(stroke); stroke = null; draw(); });
  canvas.addEventListener('pointercancel', () => { stroke = null; draw(); });
  const example = (from: Pt) => {
    addDemo(curve(from, 40 + (demos.length % 4) * 30));
    draw();
  };
  $('#im-example').addEventListener('click', () => example(start));
  $('#im-recovery').addEventListener('click', () => example(off));
  $('#im-push').addEventListener('click', (e) => {
    pushed = !pushed;
    (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(pushed));
    (e.currentTarget as HTMLElement).textContent = pushed ? 'Off course: on' : 'Start it off course';
  });
  $('#im-run').addEventListener('click', () => {
    if (!demos.length) return say('There is nothing to imitate yet. Record a demonstration first.', 'bad');
    const data = samples(demos);
    const from = pushed ? off : start;
    run = rollout(data, from, 110, goal);
    const closest = Math.min(...run.map((p) => Math.hypot(p.x - goal.x, p.y - goal.y)));
    const worst = Math.max(...run.map((p) => nearest(data, p).dist));
    draw();
    drive();
    const onCourse = rollout(data, start, 110, goal).some((p) => Math.hypot(p.x - goal.x, p.y - goal.y) < 26);
    met({ demos: demos.length, pushed, reached: closest < 26, onCourse }).forEach(pass);
    if (closest < 26) say(`Reached the goal. It never strayed more than ${worst.toFixed(0)} px from something you showed it.`, 'good');
    else say(`Missed by ${closest.toFixed(0)} px. It was up to ${worst.toFixed(0)} px from any demonstration, where it has no idea what to do.`, 'bad');
  });
  $('#im-clear').addEventListener('click', () => { demos = []; run = []; say('Cleared.'); draw(); drive(); });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  draw();
  drive();
}
