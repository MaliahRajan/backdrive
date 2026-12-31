import * as THREE from 'three';
import { html, slider } from '../dom';
import * as sim from '../logic/sim-arm';
import { sixAxis } from '../logic/workbench-robots';
import { missions } from '../missions';
import { floor, loop, robot, solid, stage } from '../robot3d';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="sim-view"><canvas role="img" aria-label="The arm, its table, three blocks and a marked pad. Drag to look around."></canvas></div>
    <div class="row"><button type="button" class="btn dark" id="la-grip" aria-pressed="false">Close gripper</button><button type="button" class="btn" id="la-reset">Start again</button></div>
    <fieldset class="sim-knobs"><legend>Where should the gripper be?</legend>
      ${slider('la-x', 'Forward and back', -3.5, 3.5, 0.1, 2.5)}${slider('la-z', 'Left and right', -3.5, 3.5, 0.1, 0)}${slider('la-h', 'Height', 0.1, 2.4, 0.05, 1.4)}</fieldset>
    <dl class="cards"><div><dt>Waist</dt><dd id="la-j1"></dd></div><div><dt>Shoulder</dt><dd id="la-j2"></dd></div><div><dt>Elbow</dt><dd id="la-j3"></dd></div><div><dt>Wrist</dt><dd id="la-j5"></dd></div></dl>
    <p class="status" role="status" id="la-status"></p>`);
  const view = stage($<HTMLCanvasElement>('canvas'), { at: [0.6, 0.8, 0], turn: 0.35, tilt: 0.62, far: 14 });
  const body = robot(sixAxis);
  const cubes = new Map(sim.table().blocks.map((b) => [b.id, solid([{ box: [sim.SIZE, sim.SIZE, sim.SIZE], at: [0, 0, 0], paint: b.id }])]));
  const pad = solid([{ rod: [0.45, 0.03], at: [0, 0, 0], up: true, paint: 'pcb' }]);
  pad.position.set(sim.PAD.x, sim.TABLE + 0.015, sim.PAD.z);
  // A spot under the gripper, so that depth can be judged from any angle.
  const spot = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 32), new THREE.MeshBasicMaterial({ color: 0x3d3bf3 }));
  spot.rotation.x = -Math.PI / 2;
  view?.scene.add(floor(12, 10, sim.TABLE), body.group, pad, spot, ...cubes.values());

  let t = sim.table(), shown = { ...t.hand };
  const pass = missions(el, 'lab-arm', [
    { id: 'lift', task: 'Pick up any block and lift it high.' },
    { id: 'pad', task: 'Put the red block on the green pad.' },
    { id: 'tower', task: 'Stack all three blocks.' },
  ]);
  const say = (text: string) => { $('#la-status').textContent = text; };
  const input = (id: string) => $<HTMLInputElement>(`#la-${id}`);
  const paint = () => {
    for (const id of ['x', 'z', 'h']) $(`#la-${id}-out`).textContent = input(id).value;
    $('#la-grip').textContent = t.closed ? 'Open gripper' : 'Close gripper';
    $('#la-grip').setAttribute('aria-pressed', String(t.closed));
    const j = sim.solve(t.hand.x, t.hand.z, t.hand.h)!;
    for (const k of ['j1', 'j2', 'j3', 'j5'] as const) $(`#la-${k}`).textContent = `${Math.round(j[k])}°`;
    if (sim.lifted(t)) pass('lift');
    if (sim.onPad(t)) pass('pad');
    if (sim.tower(t)) pass('tower');
  };
  for (const id of ['x', 'z', 'h']) input(id).addEventListener('input', () => {
    const ok = sim.move(t, Number(input('x').value), Number(input('z').value), Number(input('h').value));
    say(ok ? (t.held ? `Holding the ${t.held.id} block.` : 'Move over a block, go down to it and close the gripper.') : 'The arm cannot reach there with the hand pointing down.');
    paint();
  });
  $('#la-grip').addEventListener('click', () => {
    sim.grip(t, !t.closed);
    say(t.closed ? (t.held ? `Got the ${t.held.id} block.` : 'Closed on nothing. Lower the hand onto a block first.') : 'Gripper open.');
    paint();
  });
  $('#la-reset').addEventListener('click', () => {
    t = sim.table();
    for (const id of ['x', 'z', 'h'] as const) input(id).value = String(t.hand[id]);
    say('The blocks are back.');
    paint();
  });
  // The picture glides after the sliders, the way a motor would.
  const tick = (dt: number) => { for (const k of ['x', 'z', 'h'] as const) shown[k] += (t.hand[k] - shown[k]) * Math.min(1, dt * 10); };
  const draw = () => {
    if (!view) return;
    const j = sim.solve(shown.x, shown.z, shown.h) ?? sim.solve(t.hand.x, t.hand.z, t.hand.h)!;
    body.pose(j);
    spot.position.set(shown.x, sim.TABLE + 0.02, shown.z);
    for (const b of t.blocks) {
      const at = b === t.held ? { x: shown.x, z: shown.z, y: Math.max(0, shown.h - sim.TABLE - sim.SIZE / 2) } : b;
      cubes.get(b.id)!.position.set(at.x, sim.TABLE + at.y + sim.SIZE / 2, at.z);
    }
    view.render();
  };
  say('Move over a block, go down to it and close the gripper.');
  paint();
  loop(el, tick, draw);
}
