/** The simulation with no screen attached: real MuJoCo physics stepped by the real walking
 *  policy. It takes the engine and the policy as arguments so tests can run it in Node. */

export const JOINTS = [
  'left hip yaw', 'left hip roll', 'left hip pitch', 'left knee', 'left ankle',
  'neck pitch', 'head pitch', 'head yaw', 'head roll',
  'right hip yaw', 'right hip roll', 'right hip pitch', 'right knee', 'right ankle',
];
/** Joint angles (rad) that the policy's inputs and outputs are measured from. */
export const DEFAULT_POSE = [0, -0.0873, -0.4579, -0.0049, 0.453, 0.3491, 0.3491, 0, 0, 0, 0.0873, 0.4579, 0.0049, -0.453];
export const OBS_GROUPS = [
  { name: 'Gyroscope', len: 3, scale: 4 },
  { name: 'Which way is down', len: 3, scale: 1 },
  { name: 'Joint angles', len: 14, scale: 0.8 },
  { name: 'Joint speeds', len: 14, scale: 8 },
  { name: 'Its last action', len: 14, scale: 1.2 },
  { name: 'Your command', len: 13, scale: 1 },
];
export const DT = 0.02; // one control tick: 50 Hz
const PHYSICS_STEPS = 4; // 5 ms each
export const LIMITS = { vx: 0.5, vy: 0.4, wz: 2 };

export interface Knobs { friction: number; payload: number; strength: number; gravity: number; noise: number; delay: number }
export const DEFAULT_KNOBS: Knobs = { friction: 1, payload: 0, strength: 1, gravity: 9.81, noise: 0, delay: 0 };

/** Gravity direction in the body frame, from the body's orientation quaternion. */
export function projectedGravity(w: number, x: number, y: number, z: number): [number, number, number] {
  return [-2 * (x * z - w * y), -2 * (y * z + w * x), -(1 - 2 * (x * x + y * y))];
}

export type Policy = (obs: Float32Array) => Promise<Float32Array>;

export async function createDuck(mj: any, xml: string, policy: Policy, random: () => number = Math.random) {
  const model = mj.MjModel.from_xml_string(xml);
  const data = new mj.MjData(model);
  const scratch = new mj.MjData(model);
  model.opt.timestep = DT / PHYSICS_STEPS;
  const gyro = model.sensor_adr[mj.mj_name2id(model, mj.mjtObj.mjOBJ_SENSOR.value, 'imu_ang_vel')];
  const TRUNK = 1;
  const baseMass: number = model.body_mass[TRUNK];
  const baseForce = Array.from<number>(model.actuator_forcerange);

  const command = { vx: 0, vy: 0, wz: 0 };
  const obs = new Float32Array(61);
  const action = new Float32Array(14);
  const queue: Float32Array[] = [];
  let knobs = { ...DEFAULT_KNOBS };
  let push = { x: 0, y: 0, ticks: 0 };
  let ticks = 0;
  let resets = 0;

  function setKnobs(next: Partial<Knobs>) {
    knobs = { ...knobs, ...next };
    for (let g = 0; g < model.ngeom; g++) model.geom_friction[g * 3] = knobs.friction;
    for (let i = 0; i < baseForce.length; i++) model.actuator_forcerange[i] = baseForce[i]! * knobs.strength;
    model.opt.gravity[2] = -knobs.gravity;
    model.body_mass[TRUNK] = baseMass + knobs.payload;
    mj.mj_setConst(model, scratch);
  }

  function reset() {
    mj.mj_resetData(model, data);
    data.qpos[2] = 0.12;
    data.qpos[3] = 1;
    DEFAULT_POSE.forEach((v, i) => { data.qpos[7 + i] = v; data.ctrl[i] = v; });
    mj.mj_forward(model, data);
    action.fill(0);
    queue.length = 0;
    push.ticks = 0;
    ticks = 0;
    resets++;
  }

  function observe() {
    const n = () => (random() - 0.5) * 2 * knobs.noise;
    const q = data.qpos, v = data.qvel;
    for (let i = 0; i < 3; i++) obs[i] = data.sensordata[gyro + i] + n() * 2;
    const g = projectedGravity(q[3], q[4], q[5], q[6]);
    for (let i = 0; i < 3; i++) obs[3 + i] = g[i]! + n() * 0.2;
    for (let i = 0; i < 14; i++) {
      obs[6 + i] = q[7 + i] - DEFAULT_POSE[i]! + n() * 0.1;
      obs[20 + i] = v[6 + i] + n() * 4;
      obs[34 + i] = action[i]!;
    }
    obs.fill(0, 48);
    obs[48] = command.vx;
    obs[49] = command.vy;
    obs[50] = command.wz;
  }

  /** One control tick: read sensors, ask the policy, move the servos, advance 20 ms. */
  async function tick() {
    observe();
    const born = resets;
    const out = await policy(obs);
    if (born !== resets) return; // reset while the policy was running: drop the stale action
    action.set(out);
    queue.push(Float32Array.from(out));
    while (queue.length > knobs.delay + 1) queue.shift();
    const applied = queue[0]!;
    for (let i = 0; i < 14; i++) data.ctrl[i] = DEFAULT_POSE[i]! + applied[i]!;
    const on = push.ticks > 0;
    data.xfrc_applied[TRUNK * 6] = on ? push.x : 0;
    data.xfrc_applied[TRUNK * 6 + 1] = on ? push.y : 0;
    if (on) push.ticks--;
    for (let k = 0; k < PHYSICS_STEPS; k++) mj.mj_step(model, data);
    ticks++;
  }

  reset();

  return {
    mj, model, data, command, obs, action, tick, reset, setKnobs,
    get knobs() { return knobs; },
    get time() { return ticks * DT; },
    get resets() { return resets; },
    /** Shove the trunk with `newtons` for 0.2 s, at `angle` radians from where it faces. */
    shove(newtons: number, angle: number) {
      const a = angle + this.yaw;
      push = { x: Math.cos(a) * newtons, y: Math.sin(a) * newtons, ticks: 10 };
    },
    get x(): number { return data.qpos[0]; },
    get y(): number { return data.qpos[1]; },
    get height(): number { return data.qpos[2]; },
    get yaw() { const [w, x, y, z] = [3, 4, 5, 6].map((i) => data.qpos[i] as number) as [number, number, number, number]; return Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)); },
    /** Lean away from upright, in degrees. */
    get tilt() { const g = projectedGravity(data.qpos[3], data.qpos[4], data.qpos[5], data.qpos[6]); return (Math.acos(Math.min(1, Math.max(-1, -g[2]))) * 180) / Math.PI; },
    get fallen() { return this.tilt > 60 || this.height < 0.06; },
  };
}
export type Duck = Awaited<ReturnType<typeof createDuck>>;
