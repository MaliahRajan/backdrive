import mujocoWasm from '@mujoco/mujoco/mujoco.wasm?url';
import ortWasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { createDuck, DEFAULT_KNOBS, DT, LIMITS, OBS_GROUPS, type Duck, type Knobs } from '../sim/core';
import { challenges, type Sample } from '../sim/challenges';
import { load, update } from '../lib/progress';
import { track } from './analytics';
import { interpret, motion, reject } from '../sim/commands';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const root = $('#lab');
const canvas = $<HTMLCanvasElement>('#stage');
const msg = $('#boot-msg');

function paintBadges() {
  const got = new Set(load().badges);
  for (const li of $$('[data-badge]')) {
    const done = got.has(li.dataset.badge!);
    li.classList.toggle('done', done);
    li.querySelector('.state')!.textContent = done ? 'Done' : 'Not done';
  }
}
paintBadges();

async function boot() {
  const button = $<HTMLButtonElement>('#start');
  button.disabled = true;
  msg.textContent = 'Downloading the physics engine and the policy…';
  const [{ default: loadMujoco }, ort, { createView }] = await Promise.all([import('@mujoco/mujoco'), import('onnxruntime-web/wasm'), import('../sim/view')]);
  ort.env.wasm.numThreads = 1; // no special server headers needed
  ort.env.wasm.wasmPaths = { wasm: ortWasm };
  const get = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res;
  };
  const [mj, xml, session] = await Promise.all([
    loadMujoco({ locateFile: () => mujocoWasm }),
    get(`${import.meta.env.BASE_URL}sim/microduck.xml`).then((r) => r.text()),
    get(`${import.meta.env.BASE_URL}sim/walking.onnx`).then((r) => r.arrayBuffer()).then((b) => ort.InferenceSession.create(new Uint8Array(b))),
  ]);
  let ms = 0;
  const duck = await createDuck(mj, xml, async (obs) => {
    const t = performance.now();
    const out = await session.run({ [session.inputNames[0]!]: new ort.Tensor('float32', obs.slice(), [1, 61]) });
    ms = ms * 0.95 + (performance.now() - t) * 0.05;
    return out[session.outputNames[0]!]!.data as Float32Array;
  });
  run(duck, createView(canvas, duck), () => ms);
}

function run(duck: Duck, view: ReturnType<typeof import('../sim/view').createView>, ms: () => number) {
  const held = new Set<string>();
  const latched = new Set<string>();
  let paused = false, lastShove: Sample['lastShove'] = null, busy = false, last = performance.now(), owed = 0, speed = 0;

  const obsCells = $$('[data-obs]'), actBars = $$('[data-act]'), actVals = $$('[data-actv]');
  const scales = OBS_GROUPS.flatMap((g) => Array<number>(g.len).fill(g.scale));
  const paint = (v: number) => `color-mix(in srgb, ${v >= 0 ? '#3D3BF3' : '#D98200'} ${Math.round(Math.min(1, Math.abs(v)) * 100)}%, var(--card-2))`;

  /** A movement asked for in words. Any manual input or reset cancels it. */
  let job: { until: number; x: number; y: number; yaw: number } | null = null;
  const tell = (text: string, kind = '') => { const out = $('#say-result'); out.textContent = text; out.className = `status ${kind}`; };
  const cancel = (why: string) => { if (!job) return; job = null; duck.command.vx = duck.command.vy = duck.command.wz = 0; tell(why); };

  const steer = () => {
    cancel('Cancelled: you took over.');
    const on = (c: string) => held.has(c) || latched.has(c);
    duck.command.vx = (Number(on('KeyW')) - Number(on('KeyS'))) * LIMITS.vx;
    duck.command.vy = (Number(on('KeyQ')) - Number(on('KeyE'))) * LIMITS.vy;
    duck.command.wz = (Number(on('KeyA')) - Number(on('KeyD'))) * LIMITS.wz;
    for (const b of $$('[data-drive]')) b.setAttribute('aria-pressed', String(on(b.dataset.drive!)));
  };
  const reset = () => { job = null; duck.reset(); lastShove = null; latched.clear(); steer(); $('#fallen').hidden = true; view.render(); };

  function say(text: string) {
    const call = interpret(text);
    track('duck_command', { command: call?.name ?? 'not_understood' });
    $('#say-call').textContent = call ? JSON.stringify(call, null, 2) : 'No tool call.';
    if (!call) return tell('Nothing to do. Try “walk forward” or “turn right”.');
    const why = reject(call);
    if (why) return tell(`Refused: ${why}.`, 'bad');
    if (duck.fallen) return tell('Failed: the robot is on the floor. Stand it up first.', 'bad');
    latched.clear(); held.clear(); steer();
    if (call.name === 'stop') { cancel(''); return tell('Stopped.', 'good'); }
    const m = motion(call);
    duck.command.vx = m.vx * LIMITS.vx;
    duck.command.vy = m.vy * LIMITS.vy;
    duck.command.wz = m.wz * LIMITS.wz;
    job = { until: duck.time + m.seconds, x: duck.x, y: duck.y, yaw: duck.yaw };
    tell('Running…');
  }
  $('#say').addEventListener('submit', (e) => { e.preventDefault(); say($<HTMLInputElement>('#say-text').value); });
  for (const b of $$('[data-say]')) b.addEventListener('click', () => { $<HTMLInputElement>('#say-text').value = b.dataset.say!; say(b.dataset.say!); });
  /** Report what was measured, not what was asked for. */
  function follow() {
    if (!job) return;
    if (duck.fallen) return cancel('Failed: it fell.');
    if (duck.time < job.until) return;
    const moved = Math.hypot(duck.x - job.x, duck.y - job.y);
    const turned = Math.abs(Math.atan2(Math.sin(duck.yaw - job.yaw), Math.cos(duck.yaw - job.yaw))) * 180 / Math.PI;
    job = null;
    duck.command.vx = duck.command.vy = duck.command.wz = 0;
    tell(`Done: moved ${moved.toFixed(2)} m and turned ${Math.round(turned)}°.`, 'good');
  }

  addEventListener('keydown', (e) => {
    if (!/^Key[WASDQE]$/.test(e.code) || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).matches('input, textarea, dialog *')) return;
    held.add(e.code); steer(); e.preventDefault();
  });
  addEventListener('keyup', (e) => { if (held.delete(e.code)) steer(); });
  addEventListener('blur', () => { if (held.size) { held.clear(); steer(); } });
  for (const b of $$('[data-drive]')) b.addEventListener('click', () => {
    const c = b.dataset.drive!;
    if (!latched.delete(c)) latched.add(c);
    steer();
  });
  for (const b of $$('[data-shove]')) b.addEventListener('click', () => {
    const newtons = Number(b.dataset.shove), angle = (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2;
    duck.shove(newtons, angle);
    view.showShove(angle);
    lastShove = { newtons, time: duck.time };
  });
  for (const b of $$('[data-reset]')) b.addEventListener('click', reset);
  for (const b of $$('[data-zoom]')) b.addEventListener('click', () => view.zoom(Number(b.dataset.zoom)));
  for (const [sel, fn] of [['#xray', (on: boolean) => view.xray(on)], ['#pause', (on: boolean) => { paused = on; }]] as const) {
    $(sel).addEventListener('click', () => {
      const on = $(sel).getAttribute('aria-pressed') !== 'true';
      $(sel).setAttribute('aria-pressed', String(on));
      fn(on);
    });
  }
  const sliders = $$<HTMLInputElement>('[data-knob]');
  const apply = (input: HTMLInputElement) => {
    input.parentElement!.querySelector('output')!.textContent = input.value;
    duck.setKnobs({ [input.dataset.knob!]: Number(input.value) } as Partial<Knobs>);
  };
  for (const s of sliders) s.addEventListener('input', () => apply(s));
  $('#defaults').addEventListener('click', () => {
    for (const s of sliders) { s.value = String(DEFAULT_KNOBS[s.dataset.knob as keyof Knobs]); apply(s); }
  });
  for (const s of sliders) apply(s);
  reset();

  function judge() {
    const got = new Set(load().badges);
    const s: Sample = { x: duck.x, y: duck.y, yaw: duck.yaw, tilt: duck.tilt, fallen: duck.fallen, time: duck.time, lastShove, ...duck.knobs };
    for (const c of challenges) {
      if (got.has(c.id) || !c.check(s)) continue;
      update((p) => { if (!p.badges.includes(c.id)) p.badges.push(c.id); });
      track('mission_pass', { lab_id: 'duck', mission_id: c.id });
      $('#announce').textContent = `Challenge done: ${c.name}`;
      paintBadges();
    }
  }

  function readouts() {
    $('#h-time').textContent = `${duck.time.toFixed(1)} s`;
    $('#h-speed').textContent = `${speed.toFixed(2)} m/s`;
    $('#h-tilt').textContent = `${Math.round(duck.tilt)}°`;
    $('#h-ms').textContent = `${ms().toFixed(1)} ms`;
    obsCells.forEach((c, i) => { c.style.background = paint(duck.obs[i]! / scales[i]!); c.title = duck.obs[i]!.toFixed(2); });
    actBars.forEach((b, i) => {
      const v = Math.max(-1, Math.min(1, duck.action[i]! / 1.2));
      b.style.left = `${50 + Math.min(0, v) * 50}%`;
      b.style.width = `${Math.abs(v) * 50}%`;
      b.style.background = v >= 0 ? '#3D3BF3' : '#D98200';
      actVals[i]!.textContent = duck.action[i]!.toFixed(2);
    });
  }

  async function frame(now: number) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.1, (now - last) / 1000); // a background tab must not fast-forward
    last = now;
    if (busy) return;
    busy = true;
    if (!paused) {
      owed += elapsed;
      while (owed >= DT) {
        owed -= DT;
        const x = duck.x, y = duck.y;
        await duck.tick();
        speed = speed * 0.96 + (Math.hypot(duck.x - x, duck.y - y) / DT) * 0.04;
        follow();
        judge();
      }
      $('#fallen').hidden = !duck.fallen;
      readouts();
      root.dataset.ticks = String(Math.round(duck.time / DT));
      root.dataset.x = duck.x.toFixed(3);
    }
    view.render();
    busy = false;
  }

  $('#boot').hidden = true;
  $('.hud').hidden = false;
  for (const el of $$<HTMLButtonElement>('#lab button[disabled], #lab input[disabled]')) el.disabled = false;
  root.dataset.state = 'running';
  track('sim_ready', { lab_id: 'duck' });
  canvas.focus({ preventScroll: true });
  requestAnimationFrame(frame);
}

$('#start').addEventListener('click', () => {
  boot().catch((err) => {
    console.error(err);
    msg.textContent = 'It could not start. The lab needs WebAssembly and WebGL. Reload to try again.';
  });
});
