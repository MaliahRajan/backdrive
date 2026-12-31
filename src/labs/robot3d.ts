/** A 3D stage for the Lab experiments, and the Workbench robot models posed by their joints. */
import * as THREE from 'three';
import { meshes, paints } from './exploded';
import type { Assembly, Shape } from './logic/assemblies';
import { jointMatrix } from './logic/rig';

/** Meshes for loose shapes, painted and ready to add to a scene. */
export function solid(shapes: Shape[]) {
  const group = new THREE.Group();
  for (const shape of shapes) for (const m of meshes(shape)) {
    const [colour, metal] = paints[(m.userData.paint as keyof typeof paints) ?? 'alu'];
    Object.assign(m.material as THREE.MeshStandardMaterial, { metalness: metal }).color.set(colour);
    group.add(m);
  }
  return group;
}

/** A whole robot. `pose` takes the joint values the Workbench sliders use. */
export function robot(a: Assembly) {
  const group = new THREE.Group();
  const all = a.parts.flatMap((p) => p.shapes.flatMap((shape) => {
    const made = solid([shape]).children.slice() as THREE.Mesh[];
    for (const m of made) {
      m.updateMatrix();
      m.matrixAutoUpdate = false;
      m.userData = { rest: new THREE.Matrix4().makeTranslation(...p.home).multiply(m.matrix), joint: shape.joint };
      group.add(m);
    }
    return made;
  }));
  const pose = (values: Record<string, number>) => {
    for (const m of all) {
      m.matrix.copy(jointMatrix(a.joints ?? [], values, m.userData.joint)).multiply(m.userData.rest);
      m.matrixWorldNeedsUpdate = true;
    }
  };
  pose({});
  return { group, pose };
}

/** Returns null where the browser cannot draw 3D; the experiment then runs on its readouts alone. */
export function stage(canvas: HTMLCanvasElement, view: { at: [number, number, number]; turn: number; tilt: number; far: number }) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.hidden = true;
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(12, 30, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 90 });
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x666b80, 2.2));
  const target = new THREE.Vector3(...view.at);
  let { turn, tilt, far } = view, drag: { x: number; y: number } | null = null;
  const render = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // A narrow screen needs the camera further back to fit the same width.
    const d = far * Math.max(1, 1.4 / camera.aspect);
    camera.position.set(target.x + d * Math.cos(tilt) * Math.sin(turn), target.y + d * Math.sin(tilt), target.z + d * Math.cos(tilt) * Math.cos(turn));
    camera.lookAt(target);
    renderer.render(scene, camera);
  };
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    turn -= (e.clientX - drag.x) * 0.008;
    tilt = Math.min(1.45, Math.max(0.1, tilt + (e.clientY - drag.y) * 0.006));
    drag = { x: e.clientX, y: e.clientY };
    render();
  });
  return { scene, camera, target, render, zoom: (by: number) => { far *= by; render(); } };
}

export const floor = (w: number, d: number, y = 0, colour = 0xdfe3ee) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = true;
  return m;
};

/** Run `tick` in fixed steps of 20 ms for as long as the lab is on the page and the tab is showing. */
export function loop(el: HTMLElement, tick: (dt: number) => void, draw: () => void) {
  let last = performance.now(), owed = 0;
  const frame = (now: number) => {
    if (!el.isConnected) return;
    owed = Math.min(0.2, owed + (now - last) / 1000);
    last = now;
    for (; owed >= 0.02; owed -= 0.02) tick(0.02);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** Held keys and held buttons, by name. Buttons carry data-hold. */
export function holds(el: HTMLElement, keys: Record<string, string>) {
  const down = new Set<string>();
  for (const b of el.querySelectorAll<HTMLElement>('[data-hold]')) {
    const name = b.dataset.hold!;
    const on = () => down.add(name), off = () => down.delete(name);
    b.addEventListener('pointerdown', on);
    b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') on(); });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) b.addEventListener(type, off);
  }
  el.addEventListener('keydown', (e) => {
    const name = keys[e.code];
    if (name && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); down.add(name); }
  });
  el.addEventListener('keyup', (e) => { down.delete(keys[e.code] ?? ''); });
  el.addEventListener('focusout', () => down.clear());
  return down;
}
