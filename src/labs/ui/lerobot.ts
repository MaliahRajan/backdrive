import { css, html } from '../dom';
import { nearest, resample, rollout, samples, type Pt } from '../logic/imitate';
import { met, tasks } from '../goals/lerobot';
import { missions } from '../missions';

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
    say(`${demos.length} demonstration${demos.length > 1 ? 's' : ''} recorded: ${samples(demos).length} state and action pairs.`);
  };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); stroke = [pos(e)]; });
  canvas.addEventListener('pointermove', (e) => { if (stroke) { stroke.push(pos(e)); draw(); } });
  canvas.addEventListener('pointerup', () => { if (stroke) addDemo(stroke); stroke = null; draw(); });
  canvas.addEventListener('pointercancel', () => { stroke = null; draw(); });
  const example = (from: Pt) => {
    const lift = 40 + (demos.length % 4) * 30;
    addDemo(Array.from({ length: 61 }, (_, i) => {
      const t = i / 60;
      return { x: from.x + (goal.x - from.x) * t, y: from.y + (goal.y - from.y) * t - Math.sin(Math.PI * t) * lift };
    }));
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
    const onCourse = rollout(data, start, 110, goal).some((p) => Math.hypot(p.x - goal.x, p.y - goal.y) < 26);
    met({ demos: demos.length, pushed, reached: closest < 26, onCourse }).forEach(pass);
    if (closest < 26) say(`Reached the goal. It never strayed more than ${worst.toFixed(0)} px from something you showed it.`, 'good');
    else say(`Missed by ${closest.toFixed(0)} px. It was up to ${worst.toFixed(0)} px from any demonstration, where it has no idea what to do.`, 'bad');
  });
  $('#im-clear').addEventListener('click', () => { demos = []; run = []; say('Cleared.'); draw(); });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  draw();
}
