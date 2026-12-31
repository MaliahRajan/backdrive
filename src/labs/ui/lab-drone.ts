import * as THREE from 'three';
import { html, slider } from '../dom';
import * as sim from '../logic/sim-drone';
import { drone as model } from '../logic/workbench-robots';
import { missions } from '../missions';
import { floor, holds, loop, robot, stage } from '../robot3d';

const KNOBS = [['kp', 'P: pull towards the target', 0, 12, 0.5, 2], ['kd', 'D: brake', 0, 8, 0.5, 0.5], ['ki', 'I: make up what is missing', 0, 6, 0.5, 0]] as const;
/** One metre is three scene units. */
const M = 3;

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="sim-view"><canvas tabindex="0" role="img" aria-label="The drone, a ghost marking its target and three hoops. Drag to look around; W A S D move the target, R and F raise and lower it."></canvas></div>
    <div class="row sim-pad">${[['left', '←', 'Target left'], ['fwd', '↑', 'Target away'], ['back', '↓', 'Target nearer'], ['right', '→', 'Target right'], ['up', '⤒', 'Target up'], ['down', '⤓', 'Target down']].map(([k, g, n]) => `<button type="button" class="btn" data-hold="${k}" aria-label="${n}">${g}</button>`).join('')}</div>
    <div class="row"><button type="button" class="btn" id="ld-wind" aria-pressed="false">Wind</button><button type="button" class="btn" id="ld-reset">Start again</button></div>
    <fieldset class="sim-knobs"><legend>The controller</legend>${KNOBS.map(([id, label, min, max, st, v]) => slider(`ld-${id}`, label, min, max, st, v)).join('')}</fieldset>
    <dl class="cards"><div><dt>Height</dt><dd id="ld-height"></dd></div><div><dt>Target height</dt><dd id="ld-want"></dd></div><div><dt>Off target</dt><dd id="ld-off"></dd></div><div><dt>Hoops</dt><dd id="ld-hoops"></dd></div></dl>
    <p class="status" role="status" id="ld-status">It should hover at 1 m. It does not. Find out why.</p>`);
  const view = stage($<HTMLCanvasElement>('canvas'), { at: [5, 4, -3], turn: -0.25, tilt: 0.3, far: 28 });
  const body = robot(model), ghost = robot(model);
  body.group.scale.setScalar(0.65);
  ghost.group.scale.setScalar(0.65);
  ghost.group.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) Object.assign(m, { transparent: true, opacity: 0.18, depthWrite: false }); (o as THREE.Mesh).castShadow = false; });
  const hoops = sim.HOOPS.map(([x, y, z]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55 * M, 0.09, 12, 48), new THREE.MeshStandardMaterial());
    ring.position.set(x * M, y * M, z * M);
    ring.rotation.y = Math.PI / 2;
    return ring;
  });
  view?.scene.add(floor(50, 40), body.group, ghost.group, ...hoops);

  let s = sim.drone(), spin = 0;
  const pass = missions(el, 'lab-drone', [
    { id: 'hover', task: 'With no wind, hold within 5 cm of the target for 3 seconds.' },
    { id: 'hoops', task: 'Fly through the three hoops in order. The next one is orange.' },
    { id: 'wind', task: 'Turn the wind on and hold within 15 cm for 5 seconds.' },
  ]);
  const gains = () => Object.fromEntries(KNOBS.map(([id]) => [id, Number($<HTMLInputElement>(`#ld-${id}`).value)])) as unknown as sim.Gains;
  for (const [id] of KNOBS) $(`#ld-${id}`).addEventListener('input', () => { $(`#ld-${id}-out`).textContent = $<HTMLInputElement>(`#ld-${id}`).value; });
  $('#ld-wind').addEventListener('click', () => { s.wind = !s.wind; $('#ld-wind').setAttribute('aria-pressed', String(s.wind)); });
  $('#ld-reset').addEventListener('click', () => { s = sim.drone(); $('#ld-wind').setAttribute('aria-pressed', 'false'); });
  const down = holds(el, { KeyW: 'fwd', KeyS: 'back', KeyA: 'left', KeyD: 'right', KeyR: 'up', KeyF: 'down' });

  const tick = (dt: number) => {
    const move = (i: 0 | 1 | 2, by: number, lo: number, hi: number) => { s.target[i] = Math.max(lo, Math.min(hi, s.target[i] + by * dt)); };
    move(0, Number(down.has('right')) - Number(down.has('left')), -2, 6);
    move(1, Number(down.has('up')) - Number(down.has('down')), 0.2, 3.5);
    move(2, Number(down.has('back')) - Number(down.has('fwd')), -4, 2);
    const hoop = s.hoop;
    sim.step(s, gains(), dt);
    spin += dt * 1400;
    if (s.hoop > hoop) $('#ld-status').textContent = s.hoop === sim.HOOPS.length ? 'All three hoops.' : `Through hoop ${s.hoop}.`;
    if (sim.hovered(s)) pass('hover');
    if (sim.flewAll(s)) pass('hoops');
    if (sim.heldInWind(s)) pass('wind');
  };
  const draw = () => {
    $('#ld-height').textContent = `${s.p[1].toFixed(2)} m`;
    $('#ld-want').textContent = `${s.target[1].toFixed(2)} m`;
    $('#ld-off').textContent = `${Math.round(sim.off(s) * 100)} cm`;
    $('#ld-hoops').textContent = `${s.hoop} of ${sim.HOOPS.length}`;
    if (!view) return;
    hoops.forEach((h, i) => (h.material as THREE.MeshStandardMaterial).color.set(i < s.hoop ? 0x1d7449 : i === s.hoop ? 0xe8701a : 0x878d99));
    const lift = 0.35;
    body.group.position.set(s.p[0] * M, s.p[1] * M + lift, s.p[2] * M);
    ghost.group.position.set(s.target[0] * M, s.target[1] * M + lift, s.target[2] * M);
    // It leans the way it is pushing.
    body.group.rotation.set(s.v[2] * 0.12, 0, -s.v[0] * 0.12);
    const a = (((spin % 360) + 360) % 360) - 180;
    body.pose({ props: a });
    view.render();
  };
  loop(el, tick, draw);
}
