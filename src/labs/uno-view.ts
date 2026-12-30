/** The part every virtual-Uno lab shares: pick a program, run it, watch pins and serial text, pass missions. */
import { html, onSeg, seg } from './dom';
import { missions, type Mission } from './missions';
import type { Uno } from './logic/uno';

export interface Board { uno: Uno; run(ms: number): void }
export interface Program { id: string; label: string; hex: string; code: string }
export interface Spec<R extends Board> {
  lab: string;
  programs: Program[];
  /** Extra controls, under the program buttons. */
  controls: string;
  make(program: Program): R;
  wire($: <T extends Element = HTMLElement>(sel: string) => T, rig: () => R, start: () => void, restart: () => void): void;
  /** The circuit, as the inside of an SVG 540 wide. */
  draw(rig: R): { height: number; svg: string; label: string };
  trace?: { pins: [number, string][]; ms: number };
  serial?: (rig: R) => string;
  says(rig: R, program: string): string;
  met(rig: R, program: string): string[];
  tasks: Mission[];
}

/** Simulated time after which a lab pauses itself, so a forgotten tab does not run for ever. */
const LIMIT_MS = 120_000;

function trace(uno: Uno, pins: [number, string][], ms: number) {
  const from = Math.max(0, uno.ms - ms);
  const x = (t: number) => 70 + ((t - from) / ms) * 460;
  const rows = pins.map(([pin, name], i) => {
    const y = 8 + i * 34;
    const mine = uno.changes.filter((c) => c.pin === pin);
    let high = mine.findLast((c) => c.t <= from)?.high ?? false;
    let d = `M70 ${y + (high ? 0 : 20)}`;
    for (const c of mine) {
      if (c.t <= from) continue;
      high = c.high;
      d += ` H${x(c.t).toFixed(1)} V${y + (high ? 0 : 20)}`;
    }
    return `<text x="8" y="${y + 15}">${name}</text><path class="line" d="${d} H${x(uno.ms).toFixed(1)}"/>`;
  });
  return `<svg viewBox="0 0 540 ${pins.length * 34 + 20}" role="img" aria-label="Levels of ${pins.map((p) => p[1]).join(', ')} over the last ${ms} milliseconds">${rows.join('')}<text class="dim" x="530" y="${pins.length * 34 + 16}" text-anchor="end">the last ${ms} ms</text></svg>`;
}

export function unoLab<R extends Board>(el: HTMLElement, spec: Spec<R>) {
  const n = spec.lab;
  const $ = html(el, `${seg(`${n}-program`, 'Program on the chip', spec.programs.map((p) => [p.id, p.label]), spec.programs[0]!.id)}
    <details class="uno-code"><summary>Read the program</summary><pre tabindex="0"><code id="${n}-code"></code></pre></details>
    ${spec.controls}
    <div class="seg"><button type="button" id="${n}-run">Run</button><button type="button" id="${n}-reset">Reset</button></div>
    <div class="draw" id="${n}-view"></div>${spec.trace ? `<div class="draw" id="${n}-trace"></div>` : ''}
    ${spec.serial ? `<p class="label">Serial monitor</p><pre class="uno-serial" id="${n}-serial" tabindex="0" role="group" aria-label="Serial monitor"></pre>` : ''}
    <p class="uno-time" id="${n}-time"></p><p class="status" role="status" id="${n}-status"></p>`);
  const pass = missions(el, n, spec.tasks);
  let program = spec.programs[0]!;
  let rig = spec.make(program);
  let running = false;
  let last = 0;
  let drawn = 0;
  const shown = new Map<string, string>();
  const put = (id: string, markup: string, asText = false) => {
    if (shown.get(id) === markup) return;
    shown.set(id, markup);
    if (asText) $(id).textContent = markup;
    else $(id).innerHTML = markup;
  };

  const paint = () => {
    const d = spec.draw(rig);
    put(`#${n}-view`, `<svg viewBox="0 0 540 ${d.height}" role="img" aria-label="${d.label}">${d.svg}</svg>`);
    if (spec.trace) put(`#${n}-trace`, trace(rig.uno, spec.trace.pins, spec.trace.ms));
    if (spec.serial) put(`#${n}-serial`, spec.serial(rig).split('\n').slice(-9).join('\n'), true);
    put(`#${n}-time`, `Simulated time ${(rig.uno.ms / 1000).toFixed(1)} s${running ? '' : ' · paused'}`, true);
    put(`#${n}-status`, rig.uno.ms ? spec.says(rig, program.id) : 'Press Run to power the board.', true);
    if (rig.uno.ms) spec.met(rig, program.id).forEach(pass);
  };

  const frame = (now: number) => {
    if (!running || !el.isConnected) return;
    // Keep step with real time, but never hold the page up on a slow device: simulated time then runs behind.
    const want = Math.min(now - last, 100);
    last = now;
    const start = performance.now();
    for (let done = 0; done < want && performance.now() - start < 24; done += 2) rig.run(2);
    if (rig.uno.ms >= LIMIT_MS) set(false);
    if (now - drawn > 120) { drawn = now; paint(); }
    requestAnimationFrame(frame);
  };
  const set = (on: boolean) => {
    if (on === running) return;
    running = on;
    $(`#${n}-run`).textContent = on ? 'Pause' : 'Run';
    if (on) { last = performance.now(); requestAnimationFrame(frame); }
    paint();
  };
  const restart = () => {
    rig = spec.make(program);
    paint();
  };

  onSeg($(`#${n}-program`), (v) => {
    program = spec.programs.find((p) => p.id === v)!;
    $(`#${n}-code`).textContent = program.code;
    restart();
  });
  $(`#${n}-run`).addEventListener('click', () => set(!running));
  $(`#${n}-reset`).addEventListener('click', () => { set(false); restart(); });
  // Off screen, the board waits.
  new IntersectionObserver(([e]) => { if (!e!.isIntersecting) set(false); }).observe(el);
  $(`#${n}-code`).textContent = program.code;
  spec.wire($, () => rig, () => { set(true); }, restart);
  paint();
}

export const led = (x: number, y: number, on: boolean, label: string) =>
  `<circle class="${on ? 'fill-accent' : 'box'}" cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 32}" text-anchor="middle">${label}</text>`;
export const part = (x: number, y: number, w: number, label: string, soft = false) =>
  `<rect class="${soft ? 'soft' : 'box'}" x="${x}" y="${y}" width="${w}" height="34" rx="6"/><text x="${x + w / 2}" y="${y + 22}" text-anchor="middle">${label}</text>`;
/** The board, and the wires to what is joined to it. */
export const chip = (height: number, wires: [number, string][]) =>
  `<rect class="soft" x="8" y="6" width="96" height="${height - 12}" rx="8"/><text x="56" y="${height / 2 + 4}" text-anchor="middle">Uno</text>${
    wires.map(([y, pin]) => `<path class="line" d="M104 ${y} H200"/><text class="dim" x="112" y="${y - 6}">${pin}</text>`).join('')}`;
