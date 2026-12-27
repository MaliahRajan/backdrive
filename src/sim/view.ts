/** Draws the robot from the physics state. The body shapes are our own: simple solids hung on
 *  the model's joint positions, with the foot boxes exactly as the physics sees them. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Duck } from './core';

export function createView(canvas: HTMLCanvasElement, duck: Duck) {
  const { model, data } = duck;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 30);
  camera.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f6c, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5 });
  scene.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.18 }));
  floor.receiveShadow = true;
  const grid = new THREE.GridHelper(20, 80, 0x8c8578, 0x8c8578);
  grid.rotation.x = Math.PI / 2;
  Object.assign(grid.material, { transparent: true, opacity: 0.28 });
  scene.add(floor, grid);

  const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  const shell = mat(0xf0c75e), limb = mat(0xf7f4ec), dark = mat(0x2a2926), orange = mat(0xff5a1f);
  const xray = [shell, limb, orange];

  // Call this on a freshly reset duck: the world positions read below are its rest pose.
  const world = (arr: any, i: number) => new THREE.Vector3(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]);
  const quat = (arr: any, i: number) => new THREE.Quaternion(arr[i * 4 + 1], arr[i * 4 + 2], arr[i * 4 + 3], arr[i * 4]);
  const groups = Array.from({ length: model.nbody }, () => new THREE.Group());
  groups.forEach((g) => scene.add(g));
  const toLocal = (body: number, p: THREE.Vector3) => p.clone().sub(world(data.xpos, body)).applyQuaternion(quat(data.xquat, body).invert());
  const add = (body: number, geometry: THREE.BufferGeometry, material: THREE.Material, pos: THREE.Vector3, rot?: THREE.Quaternion) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.copy(pos);
    if (rot) m.quaternion.copy(rot);
    m.castShadow = true;
    groups[body]!.add(m);
    return m;
  };
  /** Place a shape given in rest-pose world coordinates onto a body. */
  const atWorld = (body: number, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) =>
    add(body, g, m, toLocal(body, new THREE.Vector3(x, y, z)), quat(data.xquat, body).invert());

  const id = (type: 'mjOBJ_BODY' | 'mjOBJ_SITE', name: string): number => duck.mj.mj_name2id(model, duck.mj.mjtObj[type].value, name);
  const trunk = id('mjOBJ_BODY', 'trunk_base');
  const head = id('mjOBJ_BODY', 'jaw_soft');
  const joints: THREE.Mesh[] = [];
  const jointMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, depthTest: false });

  for (let b = 2; b < model.nbody; b++) {
    const parent: number = model.body_parentid[b];
    const end = new THREE.Vector3(model.body_pos[b * 3], model.body_pos[b * 3 + 1], model.body_pos[b * 3 + 2]);
    const len = end.length();
    if (len > 0.004) {
      const rot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().normalize());
      add(parent, new THREE.CapsuleGeometry(0.0095, len, 4, 12), limb, end.clone().multiplyScalar(0.5), rot);
    }
    add(b, new THREE.SphereGeometry(0.012, 16, 12), dark, new THREE.Vector3());
    const dot = add(b, new THREE.SphereGeometry(0.007, 12, 8), jointMat, new THREE.Vector3());
    dot.renderOrder = 2;
    joints.push(dot);
  }
  for (let g = 0; g < model.ngeom; g++) {
    if (model.geom_bodyid[g] === 0) continue;
    const [sx, sy, sz] = [0, 1, 2].map((k) => model.geom_size[g * 3 + k] as number) as [number, number, number];
    add(model.geom_bodyid[g], new RoundedBoxGeometry(sx * 2, sy * 2, sz * 2, 3, 0.004), orange, world(model.geom_pos, g), quat(model.geom_quat, g));
  }
  atWorld(trunk, new RoundedBoxGeometry(0.095, 0.072, 0.056, 5, 0.024), shell, -0.008, 0, 0.128);
  atWorld(head, new THREE.SphereGeometry(0.04, 32, 24), shell, 0.026, 0, 0.25);
  atWorld(head, new RoundedBoxGeometry(0.04, 0.038, 0.014, 3, 0.006), orange, 0.07, 0, 0.237);
  for (const side of [-1, 1]) atWorld(head, new THREE.SphereGeometry(0.0065, 12, 8), dark, 0.057, side * 0.022, 0.265);

  const com = new THREE.Mesh(new THREE.SphereGeometry(0.01, 16, 12), new THREE.MeshBasicMaterial({ color: 0x2355b0, depthTest: false }));
  const shadowDot = new THREE.Mesh(new THREE.RingGeometry(0.008, 0.014, 24), new THREE.MeshBasicMaterial({ color: 0x2355b0, side: THREE.DoubleSide }));
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.15, 0x2355b0, 0.04, 0.03);
  com.renderOrder = 3;
  scene.add(com, shadowDot, arrow);

  let azimuth = -0.75, elevation = 0.32, distance = 1.15, inside = false, pushUntil = 0;
  const target = new THREE.Vector3(data.qpos[0], data.qpos[1], 0.11);
  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    azimuth -= (e.clientX - drag.x) * 0.008;
    elevation = Math.min(1.3, Math.max(0.03, elevation + (e.clientY - drag.y) * 0.006));
    drag = { x: e.clientX, y: e.clientY };
    render();
  });
  canvas.addEventListener('pointerup', () => { drag = null; });

  function render() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    groups.forEach((g, b) => { g.position.copy(world(data.xpos, b)); g.quaternion.copy(quat(data.xquat, b)); });
    target.lerp(new THREE.Vector3(data.qpos[0], data.qpos[1], 0.12), 0.12);
    const d = distance * Math.max(1, 1.2 / camera.aspect);
    camera.position.set(target.x + d * Math.cos(elevation) * Math.cos(azimuth), target.y + d * Math.cos(elevation) * Math.sin(azimuth), target.z + d * Math.sin(elevation));
    camera.lookAt(target);
    sun.position.set(target.x + 0.4, target.y - 0.3, 1.2);
    sun.target.position.copy(target);
    const c = world(data.subtree_com, trunk);
    com.position.copy(c);
    shadowDot.position.set(c.x, c.y, 0.001);
    com.visible = shadowDot.visible = inside;
    joints.forEach((j) => { j.visible = inside; });
    arrow.visible = performance.now() < pushUntil;
    renderer.render(scene, camera);
  }

  return {
    render,
    xray(on: boolean) {
      inside = on;
      xray.forEach((m) => { m.transparent = on; m.opacity = on ? 0.28 : 1; m.depthWrite = !on; m.needsUpdate = true; });
      render();
    },
    showShove(angle: number) {
      const a = angle + duck.yaw;
      const dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      arrow.setDirection(dir);
      arrow.position.set(duck.x, duck.y, 0.14).addScaledVector(dir, -0.22);
      pushUntil = performance.now() + 500;
    },
    zoom(factor: number) { distance = Math.min(3, Math.max(0.6, distance * factor)); render(); },
    dispose() { renderer.dispose(); },
  };
}
