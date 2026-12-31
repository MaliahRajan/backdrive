import * as THREE from 'three';
import { css, html, onSeg, seg, slider } from '../dom';
import { CELL } from '../logic/flat';
import * as sim from '../logic/sim-rover';
import { rover as model } from '../logic/workbench-robots';
import { COLS, COURSES, ROWS, state, type CourseId } from '../logic/workbench';
import { missions } from '../missions';
import { floor, holds, loop, robot, solid, stage } from '../robot3d';

/** One scene unit is 10 cm. */
const U = 10;

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('lr-room', 'Room', (Object.keys(COURSES) as CourseId[]).map((k) => [k, COURSES[k].name]), 'warehouse')}
    <div class="sim-view"><canvas tabindex="0" role="img" aria-label="The rover in its room. Drag to look around; W A S D or the arrow keys drive."></canvas>
      <svg class="sim-map" viewBox="0 0 ${COLS} ${ROWS}" role="img" aria-label="The map the rover has built" id="lr-map"></svg></div>
    <div class="row sim-pad">
      <button type="button" class="btn" data-hold="left" aria-label="Turn left">↺</button><button type="button" class="btn" data-hold="fwd" aria-label="Forward">↑</button><button type="button" class="btn" data-hold="back" aria-label="Back">↓</button><button type="button" class="btn" data-hold="right" aria-label="Turn right">↻</button>
      <button type="button" class="btn dark" id="lr-auto" aria-pressed="false">Let my rules drive</button><button type="button" class="btn" id="lr-reset">Start again</button></div>
    <fieldset class="sim-knobs"><legend>Your rules: drive on; if something is closer than this, turn until it is not</legend>
      ${slider('lr-stop', 'Turn when closer than (cm)', 15, 90, 5, 40)}${slider('lr-speed', 'Speed (cm/s)', 10, 50, 5, 30)}
      ${seg('lr-turn', 'Which way to turn', [['open', 'Towards the more open side'], ['left', 'Always left'], ['right', 'Always right']], 'open')}</fieldset>
    <dl class="cards"><div><dt>Ahead</dt><dd id="lr-ahead"></dd></div><div><dt>Mapped</dt><dd id="lr-mapped"></dd></div><div><dt>Bumps</dt><dd id="lr-bumps"></dd></div><div><dt>Time</dt><dd id="lr-time"></dd></div></dl>
    <p class="status" role="status" id="lr-status"></p>`);
  const canvas = $<HTMLCanvasElement>('canvas');
  const view = stage(canvas, { at: [0, 0, 1], turn: 0, tilt: 1.0, far: 56 });
  const walls = new THREE.Group();
  const body = robot(model);
  const holder = new THREE.Group();
  body.group.scale.setScalar(0.75);
  body.group.position.y = 0.64;
  holder.add(body.group);
  const beams = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x3d3bf3, transparent: true, opacity: 0.3 }));
  const at = (x: number, y: number): [number, number] => [x / U - (COLS * CELL) / U / 2, y / U - (ROWS * CELL) / U / 2];
  const flag = solid([{ rod: [0.08, 3], at: [0, 1.5, 0], up: true, paint: 'steel' }, { box: [1.4, 0.8, 0.08], at: [0.7, 2.6, 0], paint: 'red' }]);
  [flag.position.x, flag.position.z] = at(sim.FLAG.x, sim.FLAG.y);
  view?.scene.add(floor((COLS * CELL) / U, (ROWS * CELL) / U), walls, holder, beams, flag);

  let s = sim.rover(), auto = false, memory = { turn: 0 }, autoFor = 0, autoFrom = 0, autoBumps = 0, spin = 0, ticks = 0;
  const pass = missions(el, 'lab-rover', [
    { id: 'flag', task: 'Drive to the red flag without a single bump.' },
    { id: 'auto', task: 'Set rules that drive 20 seconds on their own without a bump.' },
    { id: 'map', task: 'Get 80% of a room onto the map.' },
  ]);

  const build = () => {
    walls.clear();
    COURSES[s.room].map.forEach((line, r) => [...line].forEach((m, c) => {
      if (m !== '#') return;
      const block = solid([{ box: [CELL / U, 1.6, CELL / U], at: [0, 0.8, 0], paint: 'alu' }]);
      [block.position.x, block.position.z] = at((c + 0.5) * CELL, (r + 0.5) * CELL);
      walls.add(block);
    }));
  };
  const sense = () => {
    const hits = sim.scan(s);
    beams.geometry.setFromPoints(hits.flatMap((h) => [new THREE.Vector3(...[at(s.bot.x, s.bot.y)[0], 1.7, at(s.bot.x, s.bot.y)[1]] as [number, number, number]), new THREE.Vector3(at(h.x, h.y)[0], 1.0, at(h.x, h.y)[1])]));
    let cells = '';
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const v = state(s.cells, c, r); if (v !== '?') cells += `<rect x="${c}" y="${r}" width="1.02" height="1.02" fill="${css(v === '#' ? '--ink' : '--card')}"/>`; }
    $('#lr-map').innerHTML = `${cells}<circle cx="${s.bot.x / CELL}" cy="${s.bot.y / CELL}" r="0.7" fill="${css('--accent') || '#3d3bf3'}"/>`;
  };
  const say = (text: string) => { $('#lr-status').textContent = text; };
  const setAuto = (on: boolean) => {
    auto = on; memory = { turn: 0 }; autoFor = 0; autoFrom = s.travelled; autoBumps = s.bumps;
    $('#lr-auto').setAttribute('aria-pressed', String(on));
    $('#lr-auto').textContent = on ? 'Take over' : 'Let my rules drive';
    say(on ? 'Your rules are driving. Change them while it goes.' : 'You are driving.');
  };
  const reset = (room = s.room) => { s = sim.rover(room); setAuto(false); build(); sense(); say('Drive to the flag, or let your rules try.'); };

  const down = holds(el, { KeyW: 'fwd', KeyS: 'back', KeyA: 'left', KeyD: 'right', ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right' });
  const tick = (dt: number) => {
    let v = Number(down.has('fwd')) - Number(down.has('back')), w = Number(down.has('right')) - Number(down.has('left'));
    if (auto) {
      const stop = Number($<HTMLInputElement>('#lr-stop').value), speed = Number($<HTMLInputElement>('#lr-speed').value);
      const prefer = $<HTMLElement>('#lr-turn button[aria-pressed="true"]').dataset.v as sim.Rules['prefer'];
      [v, w] = sim.rules(s, { stop, speed, prefer }, memory);
      autoFor += dt;
    }
    const bumps = s.bumps;
    sim.drive(s, v, w, dt);
    spin += v * dt * 300;
    if (s.bumps > bumps) { say(`Bump number ${s.bumps}. ${auto ? 'Turn sooner, or drive more slowly.' : 'Back off and turn.'}`); autoFor = 0; autoFrom = s.travelled; autoBumps = s.bumps; }
    if (++ticks % 8 === 0 && (v || w)) sense();
    if (sim.atFlag(s) && s.bumps === 0 && !auto) pass('flag');
    if (auto && autoFor >= 20 && s.bumps === autoBumps && s.travelled - autoFrom > 400) pass('auto');
    if (sim.mapped(s) >= 80) pass('map');
  };
  const draw = () => {
    $('#lr-ahead').textContent = `${Math.round(sim.ahead(s))} cm`;
    $('#lr-mapped').textContent = `${sim.mapped(s)}%`;
    $('#lr-bumps').textContent = String(s.bumps);
    $('#lr-time').textContent = `${Math.floor(s.time)} s`;
    if (!view) return;
    [holder.position.x, holder.position.z] = at(s.bot.x, s.bot.y);
    holder.rotation.y = (-s.bot.heading * Math.PI) / 180;
    body.pose({ wheels: ((((spin + 180) % 360) + 360) % 360) - 180 });
    view.render();
  };
  for (const id of ['lr-stop', 'lr-speed']) $(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value; });
  onSeg($('#lr-turn'), () => { memory = { turn: 0 }; });
  onSeg($('#lr-room'), (v) => reset(v as CourseId));
  $('#lr-auto').addEventListener('click', () => setAuto(!auto));
  $('#lr-reset').addEventListener('click', () => reset());
  reset();
  loop(el, tick, draw);
}
