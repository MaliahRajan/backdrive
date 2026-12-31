import * as THREE from 'three';
import { html, slider } from '../dom';
import * as sim from '../logic/sim-balance';
import { missions } from '../missions';
import { floor, loop, solid, stage } from '../robot3d';

const KNOBS = [
  ['kp', 'Lean: push the wheels this hard', 0, 60, 1, 0],
  ['kd', 'Lean speed: damp the wobble', 0, 15, 0.5, 0],
  ['kx', 'Distance: pull back towards home', 0, 6, 0.5, 0],
  ['kv', 'Speed: stop drifting', 0, 8, 0.5, 0],
] as const;

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="sim-view"><canvas role="img" aria-label="A two-wheeled robot seen from the side, on a floor with its home marked."></canvas></div>
    <div class="row"><button type="button" class="btn dark" id="lb-stand">Stand it up</button><button type="button" class="btn" id="lb-push-l">Push ←</button><button type="button" class="btn" id="lb-push-r">Push →</button></div>
    <fieldset class="sim-knobs"><legend>The controller: all four start at zero</legend>${KNOBS.map(([id, label, min, max, st, v]) => slider(`lb-${id}`, label, min, max, st, v)).join('')}</fieldset>
    <dl class="cards"><div><dt>Lean</dt><dd id="lb-tilt"></dd></div><div><dt>From home</dt><dd id="lb-x"></dd></div><div><dt>Upright for</dt><dd id="lb-up"></dd></div><div><dt>Pushes taken</dt><dd id="lb-pushes"></dd></div></dl>
    <p class="status" role="status" id="lb-status">Press Stand it up, and watch what happens with no controller.</p>`);
  const view = stage($<HTMLCanvasElement>('canvas'), { at: [0, 2, 0], turn: 0, tilt: 0.18, far: 17 });
  const top = solid([
    { box: [0.7, 3, 1.3], at: [0, 1.6, 0], paint: 'white' }, { box: [0.75, 0.5, 1.35], at: [0, 2.9, 0], paint: 'blue' },
    { box: [0.72, 0.5, 1.1], at: [0, 0.8, 0], paint: 'dark' }, { rod: [0.25, 0.3], at: [0, 3.25, 0], up: true, paint: 'black' },
  ]);
  const wheels = [-0.85, 0.85].map((z) => solid([{ wheel: [0.7, 0.3], at: [0, 0, z] }]));
  const bot = new THREE.Group(), lean = new THREE.Group();
  lean.add(top);
  bot.add(lean, ...wheels);
  bot.position.y = 0.7;
  const marks = solid([{ box: [0.12, 0.03, 3], at: [0, 0.02, 0], paint: 'red' }, ...[-6, -4, -2, 2, 4, 6].map((x) => ({ box: [0.05, 0.02, 3] as [number, number, number], at: [x, 0.01, 0] as [number, number, number], paint: 'steel' as const }))]);
  view?.scene.add(floor(60, 12), marks, bot);

  let s = sim.balancer(), running = false;
  const pass = missions(el, 'lab-balance', [
    { id: 'stand', task: 'Keep it upright for 10 seconds.' },
    { id: 'push', task: 'Push it three times and have it still standing.' },
    { id: 'home', task: 'Push it, and have it come back to rest on the red line.' },
  ]);
  const say = (text: string) => { $('#lb-status').textContent = text; };
  const gains = () => Object.fromEntries(KNOBS.map(([id]) => [id, Number($<HTMLInputElement>(`#lb-${id}`).value)])) as unknown as sim.Gains;
  for (const [id] of KNOBS) $(`#lb-${id}`).addEventListener('input', () => { $(`#lb-${id}-out`).textContent = $<HTMLInputElement>(`#lb-${id}`).value; });
  $('#lb-stand').addEventListener('click', () => { s = sim.balancer(); running = true; say('Standing. Raise the first number until it fights back.'); });
  for (const [id, way] of [['lb-push-l', -1], ['lb-push-r', 1]] as const) $(`#${id}`).addEventListener('click', () => sim.push(s, way));

  const tick = (dt: number) => {
    if (!running) return;
    sim.step(s, gains(), dt);
    if (s.fallen) { running = false; say('It fell. Change a number and stand it up again.'); }
    else if (Math.abs(s.x) > 8) { running = false; say('It ran off the floor. Raise the last two numbers.'); }
    if (sim.stoodUp(s)) pass('stand');
    if (sim.tookPushes(s)) pass('push');
    if (sim.cameHome(s)) pass('home');
  };
  const draw = () => {
    $('#lb-tilt').textContent = `${Math.round((s.tilt * 180) / Math.PI)}°`;
    $('#lb-x').textContent = `${s.x.toFixed(2)} m`;
    $('#lb-up').textContent = `${Math.floor(s.up)} s`;
    $('#lb-pushes').textContent = String(s.pushes);
    if (!view) return;
    // One metre is five scene units, so that small drifts can be seen.
    bot.position.x = s.x * 5;
    lean.rotation.z = -Math.max(-1.45, Math.min(1.45, s.tilt));
    for (const w of wheels) w.rotation.z = -(s.x * 5) / 0.7;
    view.camera.position.x = 0;
    view.target.x = s.x * 2.5;
    view.render();
  };
  loop(el, tick, draw);
}
