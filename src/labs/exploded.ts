/** Take an assembly apart: a 3D view with a parts list. The list alone is enough to use it. */
import * as THREE from 'three';
import { place } from '../data/curriculum';
import { pick, roles, type Assembly, type Part, type Shape } from './logic/assemblies';
import { css, html, onSeg, seg, slider } from './dom';

const colour = { compute: '--blue', sense: '--green', control: '--orange', power: '--red', body: '--ink-3' } as const;

function meshes(shape: Shape, material: THREE.Material): THREE.Mesh[] {
  const at = new THREE.Vector3(...(shape.at ?? [0, 0, 0]));
  const make = (g: THREE.BufferGeometry, p: THREE.Vector3) => { const m = new THREE.Mesh(g, material); m.position.copy(p); return m; };
  const turned = (m: THREE.Mesh) => { const [x, y, z] = shape.turn ?? [0, 0, 0]; m.rotation.x += x; m.rotation.y += y; m.rotation.z += z; return m; };
  if ('round' in shape) {
    return Array.from({ length: shape.round }, (_, i) => {
      const a = (i / shape.round) * Math.PI * 2;
      const m = make(new THREE.BoxGeometry(...shape.box), at.clone().add(new THREE.Vector3(0, Math.cos(a) * shape.radius, Math.sin(a) * shape.radius)));
      m.rotation.x = a;
      return turned(m);
    });
  }
  if ('box' in shape) return [turned(make(new THREE.BoxGeometry(...shape.box), at))];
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
    <div class="ex-stage">
      <canvas aria-hidden="true"></canvas>
      <div class="ex-marks" aria-hidden="true">${a.parts.map((p, i) => `<span data-m="${p.id}" data-role="${p.role}">${i + 1}</span>`).join('')}</div>
    </div>
    <p class="label ex-none" hidden>This browser cannot draw 3D. The parts list below does everything the picture does.</p>
    <div class="ex-view">
      <div class="seg" role="group" aria-label="View">${Object.keys(views).map((v) => `<button type="button" data-view="${v}">${v}</button>`).join('')}</div>
      ${slider('ex-apart', 'Explode (%)', 0, 100, 5, a.view.apart ?? 60)}
      ${slider('ex-turn', 'Turn (°)', -180, 180, 5, Math.round((a.view.turn * 180) / Math.PI))}
      <label><input type="checkbox" id="ex-labels" checked> Numbers on parts</label>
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
    for (const id of ['ex-apart', 'ex-turn']) $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value;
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
    const material = new THREE.MeshStandardMaterial({ roughness: 0.55 });
    const group = new THREE.Group();
    group.add(...p.shapes.flatMap((s) => meshes(s, material)));
    group.userData.id = p.id;
    scene.add(group);
    return { p, group, material };
  });

  draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const box = new THREE.Box3();
    for (const { p, group, material } of groups) {
      const k = spread(p);
      group.position.set(p.home[0] + p.away[0] * k, p.home[1] + p.away[1] * k, p.home[2] + p.away[2] * k);
      material.color.set(css(colour[p.role]));
      material.emissive.set(p.id === selected || done.includes(p.id) ? 0x555555 : 0);
      box.expandByObject(group);
    }
    const centre = box.getCenter(new THREE.Vector3());
    const angle = (Number(turn.value) * Math.PI) / 180;
    // Just far enough back for the spread as seen from this angle.
    const size = box.getSize(new THREE.Vector3());
    const wide = Math.abs(Math.cos(angle)) * size.x + Math.abs(Math.sin(angle)) * size.z;
    const depth = Math.abs(Math.sin(angle)) * size.x + Math.abs(Math.cos(angle)) * size.z;
    const high = Math.cos(tilt) * size.y + Math.abs(Math.sin(tilt)) * depth;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const d = (Math.max(wide / camera.aspect, high, a.view.size * 0.3) / (2 * half)) * 1.08 + depth * 0.2;
    camera.position.set(centre.x + d * Math.cos(tilt) * Math.sin(angle), centre.y + d * Math.sin(tilt), centre.z + d * Math.cos(tilt) * Math.cos(angle));
    camera.lookAt(centre);
    renderer.render(scene, camera);
    for (const { p, group } of groups) {
      const mark = $<HTMLElement>(`[data-m="${p.id}"]`);
      mark.hidden = !labels.checked;
      const at = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3()).project(camera);
      mark.style.left = `${((at.x + 1) / 2) * w}px`;
      mark.style.top = `${((1 - at.y) / 2) * h}px`;
    }
  };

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
    const hit = ray.intersectObjects(groups.map((g) => g.group), true)[0];
    if (hit) choose(hit.object.parent!.userData.id);
  });
  new ResizeObserver(() => draw()).observe(canvas);
  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
  paint();
}
