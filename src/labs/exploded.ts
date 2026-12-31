/** Take an assembly apart: a 3D view with a parts list. The list alone is enough to use it. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { controlOf, controls, jointMatrix, moving } from './logic/rig';
import { place } from '../data/curriculum';
import { pick, roles, type Assembly, type Paint, type Part, type Shape } from './logic/assemblies';
import { css, html, onSeg, seg, slider } from './dom';

const colour = { compute: '--blue', sense: '--green', control: '--orange', power: '--red', body: '--ink-3' } as const;

export const paints: Record<Paint, [colour: string, metal: number]> = {
  alu: ['#c3c8d2', 0.5], steel: ['#878d99', 0.6], dark: ['#454954', 0.2], black: ['#191a1f', 0.1], rubber: ['#24252a', 0], white: ['#e8ebf1', 0],
  yellow: ['#f2b705', 0.1], orange: ['#e8701a', 0.1], red: ['#c4352b', 0.1], blue: ['#2c58cf', 0.2], pcb: ['#1d7449', 0.1], gold: ['#d6a53b', 0.6], glass: ['#2e5f9e', 0.7],
};

/** The meshes of one shape. Each remembers its own paint, if it has one. */
export function meshes(shape: Shape): THREE.Mesh[] {
  const at = new THREE.Vector3(...('at' in shape && shape.at ? shape.at : [0, 0, 0]));
  const make = (g: THREE.BufferGeometry, p: THREE.Vector3, paint = shape.paint) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.5 }));
    m.position.copy(p);
    m.userData.paint = paint;
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const turned = (m: THREE.Mesh) => { const [x, y, z] = shape.turn ?? [0, 0, 0]; m.rotation.x += x; m.rotation.y += y; m.rotation.z += z; return m; };
  // Painted boxes get softened edges; the simple models keep sharp ones.
  const box = (size: [number, number, number]) => (shape.paint ? new RoundedBoxGeometry(...size, 2, Math.min(0.07, Math.min(...size) * 0.3)) : new THREE.BoxGeometry(...size));
  const plus = (x: number, y: number, z: number) => at.clone().add(new THREE.Vector3(x, y, z));
  if ('wheel' in shape) {
    const [r, width] = shape.wheel;
    const flat = (g: THREE.BufferGeometry, p: THREE.Vector3, paint: Paint) => { const m = make(g, p, paint); m.rotation.x = Math.PI / 2; return m; };
    return [
      flat(new THREE.CylinderGeometry(r * 0.92, r * 0.92, width, 36), at, 'rubber'),
      ...Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const m = make(new THREE.BoxGeometry(r * 0.2, r * 0.12, width * 1.04), plus(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 0), 'rubber');
        m.rotation.z = a + Math.PI / 2;
        return m;
      }),
      flat(new THREE.CylinderGeometry(r * 0.56, r * 0.56, width * 1.08, 28), at, 'yellow'),
      flat(new THREE.CylinderGeometry(r * 0.16, r * 0.16, width * 1.3, 12), at, 'steel'),
      ...[0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((side) => {
        const a = (i / 5) * Math.PI * 2;
        const m = make(new THREE.BoxGeometry(r * 0.34, r * 0.1, 0.03), plus(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, side * width * 0.56), 'dark');
        m.rotation.z = a;
        return m;
      })),
    ];
  }
  if ('blades' in shape) {
    return [make(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 16), at, 'steel'), ...[-1, 1].map((side) => {
      const m = make(new THREE.SphereGeometry(shape.blades / 4, 16, 8), plus((side * shape.blades) / 4, 0.05, 0), shape.paint);
      m.scale.set(1, 0.05, 0.24);
      m.rotation.x = side * 0.18;
      return m;
    })];
  }
  if ('screws' in shape) return shape.screws.map((p) => make(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 6), new THREE.Vector3(...p), shape.paint ?? 'steel'));
  if ('cable' in shape) {
    const curve = new THREE.CatmullRomCurve3(shape.cable.map((p) => new THREE.Vector3(...p)));
    const m = make(new THREE.TubeGeometry(curve, 32, shape.thick ?? 0.035, 8), new THREE.Vector3(), shape.paint ?? 'black');
    m.userData.cable = true;
    return [m];
  }
  if ('round' in shape) {
    return Array.from({ length: shape.round }, (_, i) => {
      const a = (i / shape.round) * Math.PI * 2;
      const m = make(box(shape.box), plus(0, Math.cos(a) * shape.radius, Math.sin(a) * shape.radius));
      m.rotation.x = a;
      return turned(m);
    });
  }
  if ('box' in shape) return [turned(make(box(shape.box), at))];
  if ('ring' in shape) { const m = make(new THREE.TorusGeometry(...shape.ring, 10, 40), at); m.rotation.y = Math.PI / 2; return [turned(m)]; }
  const [r, length] = shape.rod;
  const m = make(new THREE.CylinderGeometry(r, r, length, 32), at);
  if (!shape.up) m.rotation.z = Math.PI / 2;
  return [turned(m)];
}

/** Turn (degrees) and tilt (radians) for the view buttons. The shaft, or the front of a robot, is +x. */
const views: Record<string, [number, number]> = { 'Three-quarter': [35, 0.45], Front: [90, 0.05], Side: [0, 0.05], Top: [0, 1.35] };

export function exploded(el: HTMLElement, a: Assembly, solve: (task: string, picked: string[]) => void) {
  const spent = a.budget.stages.reduce((s, [, n]) => s + n, 0);
  const $ = html(el, `
    ${seg('ex-mode', 'What to do', [['explore', 'Explore'], ...a.challenges.map((c): [string, string] => [c.id, c.button])], 'explore')}
    <p class="ex-task" id="ex-task"></p>
    <div class="ex-stage${a.showroom ? ' ex-big' : ''}">
      <canvas aria-hidden="true"></canvas>
      <div class="ex-marks" aria-hidden="true">${a.parts.map((p, i) => `<span data-m="${p.id}" data-role="${p.role}">${i + 1}</span>`).join('')}</div>
    </div>
    <p class="label ex-none" hidden>This browser cannot draw 3D. The parts list below does everything the picture does.</p>
    <div class="ex-view">
      <div class="seg" role="group" aria-label="View">${Object.keys(views).map((v) => `<button type="button" data-view="${v}">${v}</button>`).join('')}</div>
      ${a.showroom ? `<div class="row">
        <button type="button" class="btn" id="ex-spin" aria-pressed="false">Auto rotate</button>
        <button type="button" class="btn" id="ex-open" aria-pressed="false">Exploded view</button>
        ${a.joints ? '<button type="button" class="btn" id="ex-move" aria-pressed="false">Move by itself</button>' : ''}
        <button type="button" class="btn" id="ex-reset">Reset</button>
        <label><input type="checkbox" id="ex-roles"> Colour by role</label>
      </div>` : ''}
      ${slider('ex-apart', 'Explode (%)', 0, 100, 5, a.showroom ? 0 : 60)}
      ${slider('ex-turn', 'Turn (°)', -180, 180, 5, Math.round((a.view.turn * 180) / Math.PI))}
      <label><input type="checkbox" id="ex-labels" checked> Numbers on parts</label>
      ${a.joints ? `<fieldset class="ex-joints"><legend>Joints</legend>${controls(a.joints).map((j) => slider(`ex-j-${controlOf(j)}`, j.label, j.min, j.max, 1, 0)).join('')}</fieldset>` : ''}
    </div>
    <ol class="ex-parts">${a.parts.map((p, i) => `<li><button type="button" data-p="${p.id}" data-role="${p.role}" aria-pressed="false"><b>${i + 1}</b> ${p.name} <small>${roles[p.role]}</small></button></li>`).join('')}</ol>
    <p class="status" role="status">Pick a part, on the picture or in the list, to see what it does.</p>
    <p class="ex-more" hidden><a></a></p>
    <div class="table-wrap"><table><caption>Connections</caption><thead><tr><th>Link</th><th>Wires</th><th>Carries</th></tr></thead>
      <tbody>${a.links.map((l) => `<tr><td>${l.name}</td><td>${l.wires}</td><td>${l.carries}</td></tr>`).join('')}</tbody></table></div>
    <div class="table-wrap"><table><caption>${a.budget.title}: example timings, not measurements</caption><thead><tr><th>Stage</th><th>Time (${a.budget.unit})</th></tr></thead>
      <tbody>${[...a.budget.stages, ['Spare', a.budget.total - spent]].map(([name, n]) => `<tr><td>${name}</td><td><span class="ex-bar" style="width:${(Number(n) / a.budget.total) * 120}px"></span> ${n}</td></tr>`).join('')}</tbody></table></div>`);

  let mode = 'explore', done: string[] = [], selected = '';
  const canvas = $<HTMLCanvasElement>('canvas');
  const status = $('.status');
  const apart = $<HTMLInputElement>('#ex-apart'), turn = $<HTMLInputElement>('#ex-turn'), labels = $<HTMLInputElement>('#ex-labels');
  const challenge = () => a.challenges.find((c) => c.id === mode);
  const spread = (p: Part) => (challenge()?.rebuild && done.includes(p.id) ? 0 : Number(apart.value) / 100);
  let tilt = a.view.tilt;
  let draw = () => {};

  function paint() {
    el.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === selected || done.includes(b.dataset.p!))));
    for (const input of el.querySelectorAll<HTMLInputElement>('.ex-view input[type="range"]')) $(`#${input.id}-out`).textContent = input.value;
    el.querySelector('#ex-open')?.setAttribute('aria-pressed', String(Number($<HTMLInputElement>('#ex-apart').value) > 0));
    const c = challenge();
    $('#ex-task').textContent = c ? `${c.task}${c.answer.length > 1 ? ` (${done.length} of ${c.answer.length})` : ''}` : '';
    draw();
  }

  function choose(id: string) {
    const part = a.parts.find((p) => p.id === id)!;
    const c = challenge();
    selected = id;
    const lesson = part.lesson ? place.get(part.lesson) : undefined;
    $('.ex-more').hidden = !lesson || !!c;
    if (lesson) Object.assign($<HTMLAnchorElement>('.ex-more a'), { href: `${import.meta.env.BASE_URL}lessons/${lesson.slug}`, textContent: `Lesson: ${lesson.title}` });
    if (!c) status.textContent = `${part.name}. ${part.what}`;
    else {
      const next = pick(c.answer, done, id);
      done = next.done;
      selected = '';
      status.textContent = next.complete ? `✓ Correct. ${part.name}. ${part.what}`
        : next.ok ? `✓ ${part.name}. Now the next one.` : `✗ Not the ${part.name.toLowerCase()}${c.answer.length > 1 ? '. Start again from the first' : ''}.`;
      if (next.complete) solve(c.id, done);
    }
    paint();
  }

  onSeg($('#ex-mode'), (v) => {
    mode = v; done = []; selected = '';
    $('.ex-more').hidden = true;
    if (challenge()?.rebuild) apart.value = '100';
    status.textContent = v === 'explore' ? 'Pick a part, on the picture or in the list, to see what it does.' : 'Pick your answer on the picture or in the list.';
    paint();
  });
  el.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => b.addEventListener('click', () => choose(b.dataset.p!)));
  el.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const [degrees, angle] = views[b.dataset.view!]!;
    turn.value = String(degrees);
    tilt = angle;
    paint();
  }));
  for (const input of [apart, turn, labels]) input.addEventListener('input', paint);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    $('.ex-stage').hidden = true;
    $('.ex-view').hidden = true;
    $('.ex-none').hidden = false;
    paint();
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x555a70, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  const groups = a.parts.map((p) => {
    const group = new THREE.Group();
    const all = p.shapes.flatMap((shape) => meshes(shape).map((m) => {
      m.updateMatrix();
      m.matrixAutoUpdate = false;
      m.userData.rest = m.matrix.clone();
      m.userData.joint = shape.joint;
      return m;
    }));
    group.add(...all);
    group.userData.id = p.id;
    scene.add(group);
    return { p, group, all };
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  if (a.showroom) {
    renderer.shadowMap.enabled = true;
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 30 });
    sun.position.set(4, 9, 5);
    scene.add(floor);
  }

  /** Put every mesh where the joints say, inside its part's group. */
  function pose(values: Record<string, number>) {
    for (const { p, all } of groups) {
      const home = new THREE.Matrix4().makeTranslation(...p.home), back = home.clone().invert();
      for (const m of all) {
        m.matrix.copy(back).multiply(jointMatrix(a.joints ?? [], values, m.userData.joint)).multiply(home).multiply(m.userData.rest);
        m.matrixWorldNeedsUpdate = true;
      }
    }
  }
  const values = () => Object.fromEntries(controls(a.joints ?? []).map((j) => [controlOf(j), Number($<HTMLInputElement>(`#ex-j-${controlOf(j)}`).value)]));
  const roleColours = () => el.querySelector<HTMLInputElement>('#ex-roles')?.checked;

  draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const box = new THREE.Box3();
    // Frame the robot at rest, so that the camera holds still while the joints move.
    pose({});
    for (const { p, group, all } of groups) {
      const k = spread(p);
      group.position.set(p.home[0] + p.away[0] * k, p.home[1] + p.away[1] * k, p.home[2] + p.away[2] * k);
      for (const m of all) {
        const material = m.material as THREE.MeshStandardMaterial;
        const paint = roleColours() ? undefined : paints[m.userData.paint as Paint];
        material.color.set(paint ? paint[0] : css(colour[p.role]));
        material.metalness = paint ? paint[1] : 0;
        material.emissive.set(p.id === selected || done.includes(p.id) ? (a.showroom ? 0x2233aa : 0x555555) : 0);
        m.visible = !m.userData.cable || k === 0;
      }
      group.updateMatrixWorld(true);
      box.expandByObject(group);
    }
    floor.position.y = box.min.y - 0.01;
    const centre = box.getCenter(new THREE.Vector3());
    const angle = (Number(turn.value) * Math.PI) / 180;
    // Just far enough back for the spread as seen from this angle.
    const size = box.getSize(new THREE.Vector3());
    const wide = Math.abs(Math.cos(angle)) * size.x + Math.abs(Math.sin(angle)) * size.z;
    const depth = Math.abs(Math.sin(angle)) * size.x + Math.abs(Math.cos(angle)) * size.z;
    const high = Math.cos(tilt) * size.y + Math.abs(Math.sin(tilt)) * depth;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const d = (Math.max(wide / camera.aspect, high, a.view.size * 0.3) / (2 * half)) * (a.joints ? 1.16 : 1.08) + depth * 0.2;
    camera.position.set(centre.x + d * Math.cos(tilt) * Math.sin(angle), centre.y + d * Math.sin(tilt), centre.z + d * Math.cos(tilt) * Math.cos(angle));
    camera.lookAt(centre);
    pose(values());
    scene.updateMatrixWorld(true);
    renderer.render(scene, camera);
    for (const { p, group } of groups) {
      const mark = $<HTMLElement>(`[data-m="${p.id}"]`);
      mark.hidden = !labels.checked;
      const at = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3()).project(camera);
      mark.style.left = `${((at.x + 1) / 2) * w}px`;
      mark.style.top = `${((1 - at.y) / 2) * h}px`;
    }
  };

  if (a.showroom) {
    let spinning = false, playing = false, last = 0, time = 0, frame = 0;
    const button = (id: string) => el.querySelector<HTMLButtonElement>(`#${id}`);
    const press = (id: string, on: boolean) => button(id)?.setAttribute('aria-pressed', String(on));
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (spinning) turn.value = String((((Number(turn.value) + dt * 25 + 180) % 360) + 360) % 360 - 180);
      if (playing) {
        time += dt;
        for (const j of controls(a.joints!)) $<HTMLInputElement>(`#ex-j-${controlOf(j)}`).value = String(Math.round(moving(j, time)));
      }
      paint();
      // A page that has been left takes its lab with it.
      if ((spinning || playing) && canvas.isConnected) frame = requestAnimationFrame(tick);
    };
    const run = () => { if (!frame && (spinning || playing)) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    button('ex-spin')!.addEventListener('click', () => { spinning = !spinning; press('ex-spin', spinning); run(); });
    button('ex-move')?.addEventListener('click', () => { playing = !playing; press('ex-move', playing); run(); });
    button('ex-open')!.addEventListener('click', () => { apart.value = Number(apart.value) ? '0' : '60'; paint(); });
    button('ex-reset')!.addEventListener('click', () => {
      spinning = playing = false;
      time = 0;
      press('ex-spin', false);
      press('ex-move', false);
      apart.value = '0';
      turn.value = String(Math.round((a.view.turn * 180) / Math.PI));
      tilt = a.view.tilt;
      for (const j of controls(a.joints ?? [])) $<HTMLInputElement>(`#ex-j-${controlOf(j)}`).value = '0';
      paint();
    });
    el.querySelector('#ex-roles')!.addEventListener('change', paint);
  }
  for (const j of controls(a.joints ?? [])) $<HTMLInputElement>(`#ex-j-${controlOf(j)}`).addEventListener('input', paint);

  let drag: { x: number; y: number; moved: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    turn.value = String(((((Number(turn.value) - dx * 0.6 + 180) % 360) + 360) % 360) - 180);
    tilt = Math.max(-1.2, Math.min(1.35, tilt + dy * 0.006));
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    paint();
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerup', (e) => {
    const tap = drag && drag.moved < 6;
    drag = null;
    if (!tap) return;
    const r = canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const hit = ray.intersectObjects(groups.map((g) => g.group), true).find((h) => h.object.visible);
    if (hit) choose(hit.object.parent!.userData.id);
  });
  new ResizeObserver(() => draw()).observe(canvas);
  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
  paint();
}
