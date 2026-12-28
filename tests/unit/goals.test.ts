/** Every lab mission can be passed with the lab's own controls, and none is passed before the learner acts. */
import { describe, expect, it } from 'vitest';
import { actuator, board, type Assembly } from '../../src/labs/logic/assemblies';

type Value = string | number | boolean | null | string[];
interface Lab { start: Record<string, Value> | null; grid: Record<string, Value[]> }

/** Slider positions from min to max. */
const range = (min: number, max: number, step: number) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => Math.round((min + i * step) * 1000) / 1000);
const both = [true, false];

/** An exploded view is passed by picking its parts in order. */
const picks = (a: Assembly): Lab => ({ start: { task: a.challenges[0]!.id, picked: [] }, grid: { task: a.challenges.map((c) => c.id), picked: a.challenges.map((c) => c.answer) } });

const labs: Record<string, Lab> = {
  'rb-wall': { start: { stopAt: 30, speed: 20, stuck: false }, grid: { stopAt: range(5, 80, 1), speed: range(10, 60, 2), stuck: both } },
  'rb-loop': { start: { speed: 20, period: 0.5, delay: 0 }, grid: { speed: range(10, 60, 5), period: range(0.05, 1.5, 0.05), delay: range(0, 1, 0.1) } },
  'rb-arm': { start: { mass: 0.5, length: 0.2, angle: 0 }, grid: { mass: range(0.1, 2, 0.05), length: range(0.05, 0.4, 0.01), angle: range(0, 90, 5) } },
  'rb-sim': { start: { steps: 20, acceleration: 0.5 }, grid: { steps: range(2, 400, 2), acceleration: range(0.1, 1, 0.1) } },
  'rb-fault': { start: { correct: false, tests: 0, loose: false }, grid: { correct: both, tests: [0, 2, 5], loose: both } },
  'py-loop': { start: { start: 100, move: 15, op: '>', finished: false }, grid: { start: range(20, 100, 5), move: range(5, 25, 1), op: ['>', '>=', '!='], finished: both } },
  'py-call': { start: { gap: 40, limit: 30, style: 'order', body: 'return', called: false }, grid: { gap: range(10, 80, 5), limit: range(10, 60, 5), style: ['order', 'swapped', 'default', 'named'], body: ['return', 'print'], called: both } },
  'py-mask': { start: { how: 'all', from: 0, to: 8, reduce: 'mean', ran: false }, grid: { how: ['all', 'slice', 'gt0', 'lt30', 'gt30'], from: range(0, 8, 1), to: range(0, 8, 1), reduce: ['min', 'max', 'mean'], ran: both } },
  'trig-circle': { start: { angle: 30, radius: 0.2, method: 'atan2', checked: false }, grid: { angle: range(-180, 180, 5), radius: [0.1, 0.15, 0.2, 0.25, 0.3], method: ['atan2', 'atan'], checked: both } },
  'arm-vectors': { start: { dx: 0, dy: 0, k: 1 }, grid: { dx: [-8, -4, 8], dy: [6, 3, -6], k: [0.5, 1] } },
  'arm-rotate': { start: { angle: 0, bx: 10, by: 0, wrong: false }, grid: { angle: [53, 90, 180], bx: [10], by: [0], wrong: both } },
  'arm-reach': { start: { t1: 60, t2: 30 }, grid: { t1: [45, 83, -10], t2: [45, -45, 90, 180] } },
  'arm-target': { start: { x: 25, y: 15, elbow: 'up', clamp: false }, grid: { x: [3, 20, 25, 45], y: [0, 3, 15, 20], elbow: ['up', 'down'], clamp: both } },
  'el-ohm': { start: { volts: 5, ohms: 25, streak: 0 }, grid: { volts: [5, 10, 11.1], ohms: [1, 20, 25], streak: [0, 2] } },
  'el-runtime': { start: { ah: 2.2, computer: 1, motor: 0, c: 5, streak: 0 }, grid: { ah: [1, 2.2, 4], computer: [1, 1.5, 2], motor: [0, 0.5, 1.5], c: [1, 5], streak: [0, 2] } },
  'el-fuse': { start: { fuse: 10, wire: 8, event: '', streak: 0 }, grid: { fuse: [3, 10, 20], wire: [8, 15], event: ['', 'run', 'motor', 'short'], streak: [0, 3] } },
  'ros-graph': { start: { built: false, last: 'ok', nodes: [] }, grid: { built: both, last: ['ok', 'no-package'], nodes: [[], ['/distance', '/driver'], ['/distance', '/distance']] } },
  'ros-qos': { start: { pubReliable: true, subReliable: true, pubLatched: false, subLatched: false, pubDepth: 10, subDepth: 10, busy: 50, lossy: false, late: false }, grid: { pubReliable: both, subReliable: both, pubLatched: both, subLatched: both, late: both, busy: [50, 150], subDepth: [1, 10], pubDepth: [10], lossy: [false] } },
  'img-grid': { start: { clip: false, lost: false, confused: false }, grid: { clip: both, lost: both, confused: both } },
  'img-colour': { start: { lamp: 'white', bright: 1, ball: 22, onBall: true, steer: 0.38 }, grid: { lamp: ['white', 'warm'], bright: [0.5, 1], ball: [6, 22], onBall: both, steer: [-0.6, 0.09] } },
  'tf-move': { start: { angle: 0, x: 3, y: 2, shiftFirst: false }, grid: { angle: [0, 90, 180], x: [0, 6, 8, 10], y: [0, -8, 6, 10], shiftFirst: both } },
  'tf-tree': { start: { chain: [], computed: false }, grid: { chain: [['fore.upper', 'upper.table', 'table.camera', 'camera.cup'], ['fore.upper', 'table.camera', 'camera.cup'], ['fore.upper', 'upper.table', 'table.upper', 'upper.table', 'table.camera', 'camera.cup']], computed: both } },
  'fit-nudge': { start: { t1: 30, t2: 60, d1: 0, d2: 0, nudged: false }, grid: { t1: [30], t2: [0, 60], d1: [0, 7, 45], d2: [0, -12, 45], nudged: both } },
  'fit-line': { start: { a: 0.7, c: 2.5, rate: 0.02, outlier: false, steps: 0, scored: false, rose: false, moved: false, from: 0 }, grid: { a: [0.7, 1], c: [2.5, 3.21], rate: [0.02, 0.11], outlier: both, steps: [0, 3], scored: both, rose: both, moved: both, from: [0, 3.44] } },
  'm3-dot': { start: { fx: 0, fy: 0, d: 20 }, grid: { fx: range(-10, 10, 1), fy: range(-10, 10, 1), d: [10, 12, 20] } },
  'm3-matrix': { start: { a: 1, b: 0, c: 0, d: 1, shape: 'plain' }, grid: { a: [-1, 0, 1], b: [-1, 0, 1], c: [0, 1], d: [0, 1], shape: ['plain', 'slanted'] } },
  'm3-rot3d': { start: { axis1: 'x', a1: 0, axis2: 'z', a2: 0, frame: 'fixed' }, grid: { axis1: ['x', 'y', 'z'], a1: [-90, 30, 90], axis2: ['x', 'y', 'z'], a2: [60, 90], frame: ['fixed', 'own'] } },
  'm3-quat': { start: { mode: 'rpy', roll: 0, pitch: 0, yaw: 0, axis: 'z', angle: 0, prev: '' }, grid: { mode: ['rpy', 'axis'], roll: [0, 30], pitch: [0, 90], yaw: [0, 30], axis: ['z', 'd'], angle: [-270, 120], prev: ['', 'rpy:0,90,0', 'axis:z,90'] } },
  'cpp-types': { start: { kind: 'int', pass: 'value', trips: 1, ran: false }, grid: { kind: ['int', 'double'], pass: ['value', 'ref', 'const'], trips: range(1, 8, 1), ran: both } },
  'cpp-timing': { start: { method: 'for', work: 0, slow: false, ran: false }, grid: { method: ['for', 'until'], work: range(0, 30, 1), slow: both, ran: both } },
  'cpp-container': { start: { actions: [] }, grid: { actions: [['build', 'run-plain', 'remove'], ['build', 'run-volume', 'remove', 'run-volume'], ['build', 'edit', 'run-plain'], ['edit', 'build', 'run-plain']] } },
  'rate-slope': { start: { t: 0, h: 2, whole: false, measured: false }, grid: { t: range(0, 3, 0.5), h: [2, 1, 0.5, 0.1, 0.01], whole: both, measured: both } },
  'rate-sum': { start: { dt: 1, rule: 'start', bias: 0, added: false }, grid: { dt: [1, 0.5, 0.1, 0.01], rule: ['start', 'end'], bias: range(0, 2, 0.25), added: both } },
  'tool-log-plot': { start: { run: 'a', every: 1, mark: 0, cause: 'none', level: 'INFO', checked: false }, grid: { run: ['a', 'b', 'c'], every: range(1, 8, 1), mark: range(0, 4, 0.1), cause: ['none', 'dropout', 'stuck', 'ok'], level: ['INFO', 'WARNING'], checked: both } },
  'tool-fsm': { start: { table: 'careful', timeout: true, events: [] }, grid: { table: ['careful', 'careless'], timeout: both, events: [['start', 'quiet', 'quiet', 'reset', 'start', 'near'], ['start', 'quiet', 'quiet', 'reset'], ['start', 'quiet', 'quiet', 'quiet', 'quiet', 'quiet']] } },
  'tool-shell': { start: { history: [] }, grid: { history: [['cd robot', 'cd logs', 'count run2.log'], ['cd robot', 'run start.sh', 'chmod start.sh', 'run start.sh'], ['cd robot', 'rm *']] } },
  'tool-git': { start: { history: [] }, grid: { history: [['set35', 'restore'], ['set90', 'add', 'commit', 'revert'], ['branch', 'set35', 'add', 'commit', 'main', 'merge']] } },
  'sig-reg': { start: { kind: 'linear', vin: 11.1, load: 0.2, ran: false }, grid: { kind: ['linear', 'switching'], vin: range(5, 12.6, 0.1), load: range(0, 2, 0.1), ran: [true] } },
  'sig-brownout': { start: { emf: 8.4, ohms: 0.2, start: 1, dropout: 2, ran: false, previous: null }, grid: { emf: range(6, 12.6, 0.2), ohms: [0.05, 0.2, 0.3], start: [0, 3, 5], dropout: [2, 0.5], ran: [true], previous: [null, { emf: 12.6, ohms: 0.2, start: 3, dropout: 2 } as never] } },
  'sig-jitter': { start: { board: 'sbc', job: 'motors', period: 10, busy: false, ran: false }, grid: { board: ['mcu', 'sbc'], job: ['motors', 'vision'], period: range(1, 100, 1), busy: both, ran: [true] } },
  'sig-pin': { start: { load: 'led', ohms: 100, ran: false }, grid: { load: ['led', 'motor'], ohms: range(0, 1000, 10), ran: [true] } },
  'sig-pwm': { start: { duty: 50, hz: 100, ran: false, previous: null }, grid: { duty: range(0, 100, 1), hz: [10, 30, 100, 500, 1000], ran: [true], previous: [null, { duty: 40, hz: 10 } as never] } },
  'sig-adc': { start: { battery: 11.1, top: 100, bottom: 10, bits: 10, ran: false, previous: null }, grid: { battery: range(9, 12.6, 0.1), top: [10, 47, 100], bottom: [10, 27, 47, 100], bits: [8, 12], ran: [true], previous: [null, { battery: 11.1, top: 100, bottom: 27, bits: 8 } as never] } },
  'sig-sample': { start: { f: 3, rate: 40, ran: false }, grid: { f: range(1, 20, 1), rate: range(2, 100, 1), ran: [true] } },
  'asm-wire-drop': { start: { awg: 26, length: 0.5, amps: 1, poor: false, found: false }, grid: { awg: [20, 22, 24, 30], length: [0.5, 2, 3], amps: [1, 2, 3], poor: both, found: both } },
  'asm-cable-route': { start: { h: 20, a: 40, b: 40, length: 100 }, grid: { h: [0, 10, 20], a: [20, 35, 40], b: [20, 35, 40], length: [60, 70, 80, 90, 100] } },
  'asm-bolt': { start: { screws: 2, torque: 0.05, washer: false, mass: 1 }, grid: { screws: [2, 3, 4], torque: [0.05, 0.15, 0.25, 0.6], washer: both, mass: [0.5, 1] } },
  'asm-arm-load': { start: { q1: 90, q2: 0, grams: 50 }, grid: { q1: [90, 40, 0, -45], q2: [0, -45], grams: [50, 100] } },
  'asm-arm-bringup': { start: { done: 0, broke: false, named: false }, grid: { done: [0, 6], broke: both, named: both } },
  'des-fourbar': { start: { a: 20, b: 100, c: 70, d: 90, ran: false }, grid: { a: range(20, 80, 5), b: range(40, 140, 10), c: range(30, 120, 10), d: [60, 90, 100], ran: both } },
  'des-beam': { start: { material: 'plaAlong', width: 20, depth: 10, length: 200, mass: 0.5, hung: false }, grid: { material: ['plaAlong', 'aluminium'], width: [5, 20], depth: [2, 5, 22], length: [200], mass: [0.5, 5], hung: both } },
  'des-fit': { start: { width: 60, positions: 'typed', built: false, drawn: 8, printed: false, refused: false }, grid: { width: [50, 90], positions: ['typed', 'linked'], built: both, drawn: [8, 8.5], printed: both, refused: both } },
  'des-print': { start: { orientation: 'flat', walls: 2, skin: 0.8, infill: 20, mass: 1, printed: false, held: '' }, grid: { orientation: ['flat', 'upright'], walls: [2, 3, 5], skin: [0.8, 2], infill: [0, 20], mass: [1, 2, 3], printed: both, held: ['', '3/0.8/20/2'] } },
  'des-sea': { start: { drive: 'rigid', spring: 100, speed: 0.2, ran: false }, grid: { drive: ['rigid', 'spring'], spring: [5, 25, 100], speed: [0.2, 0.5, 0.6], ran: both } },
  'fw-schedule': { start: { mode: 'finish', motor: 2, sensor: 3, log: 5, guess: 'none', ran: false }, grid: { mode: ['finish', 'priority'], motor: [2, 4], sensor: [3, 8], log: [5, 20, 30], guess: ['none', 'motor', 'log'], ran: both } },
  'fw-blink': { start: { method: 'delay', half: 500, press: 400, length: 300, stuck: false, watchdog: false, ran: false }, grid: { method: ['delay', 'clock'], half: [500], press: [400], length: [40, 300, 400], stuck: both, watchdog: both, ran: both } },
  'fw-count': { start: { method: 'poll', rate: 20, loopMs: 10, isr: 10, ran: false }, grid: { method: ['poll', 'irq'], rate: [20, 500, 2000], loopMs: [5, 10], isr: [10, 3000], ran: both } },
  'fw-deploy': { start: { running: 'old', previous: false, tested: null, change: 'message', keep: false, last: '', rescued: false }, grid: { running: ['old', 'setting'], previous: both, tested: [null, 'rule', 'setting'], change: ['message', 'rule', 'setting'], keep: [false], last: ['', 'test', 'deploy', 'rollback'], rescued: both } },
  'ros-s-action': { start: { kind: 'service', acceptsCancel: false, threads: 'one', obstacle: false, status: 'idle', asked: false }, grid: { kind: ['service', 'action'], acceptsCancel: both, threads: ['one', 'many'], obstacle: both, status: ['succeeded', 'canceled', 'aborted'], asked: both } },
  'ros-s-tf': { start: { motion: 'still', delay: 0.1, when: 'latest' }, grid: { motion: ['still', 'drive', 'turn'], delay: [0.1, 0.3, 1, 12], when: ['latest', 'stamp', 'now'] } },
  'ros-s-launch': { start: { name: 'right', written: '0.5', second: 'none', own: false }, grid: { name: ['right', 'wrong'], written: ['0.5', 'text', 'whole'], second: ['none', 'same', 'robot2'], own: both } },
  'ros-s-bag': { start: { record: 'distance', live: false, stop: 0.3 }, grid: { record: ['distance', 'cmd', 'both'], live: both, stop: range(0.2, 0.8, 0.05) } },
  'bus-uart': { start: { byte: 65, tx: 9600, rx: 9600 }, grid: { byte: [65, 85, 48, 122], tx: [9600, 19200, 38400, 57600, 115200], rx: [9600, 19200, 38400, 57600, 115200] } },
  'bus-i2c': { start: { board: 0, modules: 1, pf: 100, speed: 100000 }, grid: { board: [0, 1800], modules: range(0, 5, 1), pf: [100, 200, 400], speed: [100000, 400000] } },
  'bus-diff': { start: { wiring: 'single', amp: 0.5 }, grid: { wiring: ['single', 'flat', 'twisted'], amp: range(0, 6, 0.5) } },
  'bus-arb': { start: { left: 256, right: 512, battery: 1024 }, grid: { left: [16, 256, 257, 512, 1024], right: [16, 256, 512], battery: [16, 256, 1024] } },
  'kin-joints': { start: { slots: ['turn', 'none', 'none'], counted: false }, grid: { slots: [['turn', 'slide', 'none'], ['slide', 'slide', 'none'], ['turn', 'slide', 'across'], ['slide', 'across', 'slide']], counted: both } },
  'kin-dh': { start: { alpha: 0, a: 10, d: 0, theta: 0, target: 'A', checked: false }, grid: { alpha: [90, 0, -90], a: [0, 10, 20], d: [0, 10, 15], theta: [0, 60, -30], target: ['A', 'B', 'C', 'D'], checked: both } },
  'kin-velocity': { start: { t1: 30, t2: 60, w1: 0, w2: 0, moving: false }, grid: { t1: [0], t2: [0, 60], w1: [10, -15, -30], w2: [-40, 35, -30], moving: both } },
  'kin-ik': { start: { x: 25, y: 15, t1: 0, t2: 30, method: 'plain', steps: 0 }, grid: { x: [-20, 25, 40], y: [10, 15], t1: [0], t2: [5, -30], method: ['plain', 'damped'], steps: [30] } },
  'sen-noise': { start: { history: [] }, grid: { history: [['one|1|0|0', 'mean|50|0|0', 'mean|50|1|0', 'median|50|1|0', 'mean|50|0|1']] } },
  'sen-imu': { start: { history: [] }, grid: { history: [['accel|15|0|1|0.5', 'accel|-15|0|1|0.5', 'accel|0|0|1|0.5', 'accel|0|2|1|0.5', 'gyro|0|0|20|0.5', 'gyro|0|2|1|0.5']] } },
  'sen-range': { start: { history: [] }, grid: { history: [['sonar|200|0|0|20|20', 'sonar|200|0|0|0|20', 'sonar|200|0|0|0|0', 'sonar|200|30|0|20|20', 'sonar|200|0|1|20|20', 'lidar|200|0|1|20|20']] } },
  'sen-force': { start: { history: [] }, grid: { history: [['1.2|1', '0.5|1', '2.5|5', '0.7|3', '1.2|25']] } },
  'mov-singular': { start: { t2: 60, dir: 90, speed: 0.04, method: 'exact', lambda: 0.02, ran: false }, grid: { t2: [0, 3, 60], dir: [90, 180], speed: [0.04, 0.1], method: ['exact', 'damped'], lambda: [0.02], ran: both } },
  'mov-fivebar': { start: { q1: 105, q2: 75, ran: false }, grid: { q1: [104, 139, 175], q2: [5, 30, 41], ran: both } },
  'mov-wheels': { start: { moves: [] }, grid: { moves: [[], [{ left: -0.1, right: 0.1, time: 0.45, rule: 'scale' }, { left: 0.2, right: 0.2, time: 2.9, rule: 'scale' }, { left: 0.1, right: -0.1, time: 0.45, rule: 'scale' }], [{ left: -0.1, right: 0.1, time: 1.25, rule: 'scale' }, { left: 0.2, right: 0.2, time: 1, rule: 'scale' }, { left: 0.1, right: -0.1, time: 1.25, rule: 'scale' }], [{ left: 0.18, right: 0.4, time: 1, rule: 'clip' }]] as never } },
  'mov-trajectory': { start: { shape: 'constant', time: 2, accel: 200, ran: false }, grid: { shape: ['quintic', 'trapezoid'], time: [1, 1.1, 1.42], accel: [200, 360], ran: both } },
  'dyn-beam': { start: { load: 0, x: 50, guess: 0, checked: false, fresh: true }, grid: { load: [0, 2], x: [30, 50, 95], guess: [0, 19.5], checked: both, fresh: both } },
  'dyn-inertia': { start: { mass: 0.5, r: 20, prevMass: null, prevR: null, ran: false }, grid: { mass: [0.4, 1, 1.6], r: [10, 20, 25], prevMass: [null, 0.4, 1.6], prevR: [null, 10], ran: both } },
  'dyn-friction': { start: { force: 20, angle: 0, floor: 'wood', prevForce: null, prevAngle: null, prevFloor: null, ran: false }, grid: { force: [15, 30], angle: [20, 34, 35, 40], floor: ['wood', 'unknown'], prevForce: [null, 15], prevAngle: [null, 35, 40], prevFloor: [null, 'wood', 'unknown'], ran: both } },
  'dyn-com': { start: { torso: 0, box: 0, reach: 0, feet: 'both', ran: false }, grid: { torso: [0, 10, 14], box: [0, 1, 2], reach: [-20, 0, 30], feet: ['both', 'right'], ran: both } },
  'flt-comp': { start: { history: [] }, grid: { history: [['0.5|1|1'], ['0.5|0|1', '8|0|1'], ['8|1|0', '8|0|0'], ['0.5|1|1', '4|1|1']] } },
  'flt-bayes': { start: { model: 'allows', steps: '' }, grid: { model: ['allows', 'certain'], steps: ['LM'.repeat(12) + 'L', 'LM'.repeat(12) + 'L' + 'M'.repeat(10), 'LMLMLMLMF'] } },
  'flt-kf1': { start: { history: [] }, grid: { history: [['5|4|0', '0.5|4|0'], ['0.1|4|1'], ['0.1|4|1', '3|4|1']] } },
  'flt-kfn': { start: { history: [] }, grid: { history: [['8|0', '1|0'], ['1|1'], ['1|1', '8|1']] } },
  'eom-torques': { start: { q1: 0, q2: 90, w1: 0, w2: 0, a1: 0, a2: 0, gravity: true, model: 'full' }, grid: { q1: [0, 45], q2: [90, 120], w1: [0, 6], w2: [0], a1: [0, 8], a2: [0, 8], gravity: both, model: ['full', 'shortcut'] } },
  'eom-gravity': { start: { taken: [], share: 100, grams: 0, released: false }, grid: { taken: [[], ['-45:1', '0:1', '45:1'], ['-45:1', '0:1', '45:1', '-45:-1', '0:-1', '45:-1']], share: [100], grams: [0, 100], released: [true] } },
  'eom-sysid': { start: { motion: 'slow', w: 5, fitted: false, tested: false, richSeen: false }, grid: { motion: ['turn', 'slow', 'rich'], w: [1, 5], fitted: [true], tested: both, richSeen: both } },
  'eom-lyapunov': { start: { kp: 2, kd: 0, period: 1, share: 100, released: false }, grid: { kp: [2, 4], kd: [0, 0.2], period: [1, 50], share: [100, 0], released: [true] } },
  'pln-grow': { start: { radius: 15, growth: 0, col: 3, row: 9, tested: false }, grid: { radius: [15, 25], growth: [0, 15, 30], col: [1, 3, 12], row: [1, 8, 9], tested: both } },
  'pln-collide': { start: { y: 20, step: 10, pad: false, checked: false }, grid: { y: [25, 45, 90], step: [10, 30, 40], pad: both, checked: both } },
  'pln-bfs': { start: { runs: [] }, grid: { runs: [['21,9,0,0'], ['16,9,0,0', '16,9,1,0'], ['21,9,0,1']] } },
  'pln-astar': { start: { runs: [] }, grid: { runs: [['21,9,0', '21,9,1'], ['21,5,0', '21,5,5'], ['21,9,0', '21,9,1', '21,9,2']] } },
  'bal-pendulum': { start: { push: 0.2, strategy: 'none', step: 0, ran: false }, grid: { push: [0.35, 0.5, 0.6], strategy: ['none', 'ankle', 'step'], step: [0, 17], ran: [true] } },
  'bal-gait': { start: { duty: 0.6, rf: 0.5, lh: 0.5, rh: 0, period: 1, ran: false }, grid: { duty: [0.45, 0.8], rf: [0.25, 0.5], lh: [0.5, 0.75], rh: [0, 0.25, 0.5], period: [0.4, 1], ran: [true] } },
  'bal-wbc': { start: { x: 20, z: 30, method: 'priority', weight: 1, ran: false }, grid: { x: [20, 30, 45, 50], z: [30], method: ['weighted', 'priority'], weight: [0.25, 1], ran: [true] } },
  'mdl-urdf': { start: { history: [] }, grid: { history: [ [{ elbowX: 0.2, axis: -1, shapeX: 0, limit: 6.28, q1: 30, q2: 0 }], [{ elbowX: 0.2, axis: 1, shapeX: 0.1, limit: 2.1, q1: 30, q2: 40 }, { elbowX: 0.2, axis: 1, shapeX: 0.1, limit: 2.1, q1: 30, q2: -60 }], [{ elbowX: 0.2, axis: 1, shapeX: 0, limit: 6.28, q1: 30, q2: 40 }], [{ elbowX: 0.2, axis: 1, shapeX: 0, limit: 6.28, q1: 30, q2: 135 }], ] as never } },
  'mdl-gazebo': { start: { history: [] }, grid: { history: [ [{ task: 'wall', cmd: 'ros', scan: 'gz', clock: false, simTime: false, playing: true, step: 1, rtf: 0.5 }], [{ task: 'wall', cmd: 'ros', scan: 'ros', clock: false, simTime: false, playing: true, step: 1, rtf: 0.5 }], [{ task: 'timed', cmd: 'ros', scan: 'gz', clock: true, simTime: true, playing: true, step: 1, rtf: 0.5 }], [{ task: 'timed', cmd: 'ros', scan: 'gz', clock: false, simTime: true, playing: true, step: 500, rtf: 0.5 }], ] as never } },
  'mdl-control': { start: { log: [] }, grid: { log: [['jsb', 'fwd', 'send40'], ['fwd', 'send40'], ['fwd', 'jtc'], ['jsb', 'fwd', 'send200', 'fwd', 'jtc', 'goal']] } },
  'est-odometry': { start: { history: [] }, grid: { history: [['16|0|1|0', '16|0|-1|0'], ['16.25|0.4|1|0', '16.25|0.4|-1|0', '16.25|0.4|1|1', '16.25|0.4|1|2', '16.25|0.4|1|3', '16.25|0.4|1|4', '16.25|0.4|1|5', '16.25|0.4|1|6', '16.25|0.4|1|7', '16.25|0.4|1|8']] } },
  'est-ekf': { start: { history: [] }, grid: { history: [['0|1|0', '2|1|0'], ['1|1|0', '1|0|0'], ['1|1|60', '2|1|60']] } },
  'est-particle': { start: { n: 10, fresh: 0, actions: '' }, grid: { n: [100], fresh: [0, 5], actions: ['S'.repeat(25), 'S'.repeat(20) + 'K' + 'S'.repeat(20), 'S'.repeat(25) + 'K' + 'S'.repeat(40)] } },
  'est-fusion': { start: { history: [] }, grid: { history: [['0|0.2|0|0', '1|0.2|0|0'], ['1|0.2|0|0', '1|0.002|0|0'], ['1|0.2|1|0', '1|0.2|1|2']] } },
  'nav-p-rrt': { start: { runs: [] }, grid: { runs: [['40,600,5,1', '40,600,5,2'], ['40,200,5,1', '40,200,5,6'], ['60,2000,60,1']] } },
  'nav-p-optimise': { start: { runs: [] }, grid: { runs: [['above,16,2,0.02', 'below,16,2,0.02'], ['straight,16,6,0.02'], ['above,6,8,0.02'], ['above,16,2,0.1', 'above,16,2,0.02']] } },
  'nav-p-pursuit': { start: { runs: [] }, grid: { runs: [['0.3,0.2,0.2,false', '0.6,0.2,0.2,false'], ['0.05,0.3,0.6,false', '0.05,0.3,0.6,true']] } },
  'nav-p-dwa': { start: { runs: [] }, grid: { runs: [['doorway,true,1,1,1,1', 'doorway,false,2,1,1,1'], ['desk,false,1,1,1,1', 'desk,true,1,1,1,1'], ['doorway,true,0.2,1,1,1', 'doorway,true,1,1,1,1']] } },
  'vis-corners': { start: { x: 15, y: 15, guess: 'none', tested: false }, grid: { x: range(3, 44, 1), y: range(3, 32, 1), guess: ['flat', 'edge', 'corner'], tested: both } },
  'vis-pinhole': { start: { size: 7, z: 1.5, x: 0, f: 500, taken: false }, grid: { size: [7, 14], z: [-1, 1, 2], x: [-0.2, 0, 0.2, 0.4], f: [500, 1000], taken: both } },
  'vis-calib': { start: { f: 450, k1: -0.15, dots: 'all', measured: false }, grid: { f: range(420, 580, 10), k1: range(-0.5, 0.2, 0.05), dots: ['all', 'middle'], measured: both } },
  'vis-stereo': { start: { col: 42, half: 3, answer: 2.5, guess: 'none', searched: false }, grid: { col: range(20, 74, 1), half: range(1, 5, 1), answer: [1, 2.5], guess: ['one', 'several'], searched: both } },
  'net-bend': { start: { b1: 0, b2: 0, v1: 1, v2: 0, bend: true, job: 'one', tested: false }, grid: { b1: [0, -1], b2: [0, -1], v1: [0, 1], v2: [-2, 0, 1], bend: both, job: ['one', 'and'], tested: [true] } },
  'net-train': { start: { data: 'clean', steps: 0, loss: 1.2, prevLoss: 1.2, trainAcc: 0.52, testAcc: 0.51 }, grid: { data: ['clean', 'noisy'], steps: [200], loss: [0.1, 2], prevLoss: [0.1, 1], trainAcc: [0.5, 1], testAcc: [0.75, 0.97] } },
  'net-boxes': { start: { scene: 'apart', model: 'bright', keep: 0.3, limit: 0.8, ran: false }, grid: { scene: ['apart', 'touching', 'dim'], model: ['bright', 'mixed'], keep: [0.3, 0.9, 0.99, 0.999], limit: [0, 0.1, 0.3, 0.5, 0.8], ran: [true] } },
  'net-attend': { start: { list: 'one', angle: 0, length: 1, ran: false }, grid: { list: ['one', 'two', 'shuffled'], angle: range(0, 345, 15), length: range(0, 8, 1), ran: [true] } },
  'map-occupancy': { start: { history: [], clamp: true }, grid: { history: [['A0','B0','C0','D0'], ['A0','B2','C0','D2'], ['box','A0','box','A0','A0','A0','A0']], clamp: [true] } },
  'map-localise': { start: { n: 500, known: false, fresh: 0, history: '' }, grid: { n: [500, 3000], known: [true, false], fresh: [0, 0.2], history: ['SSSSSSSSSSSSSSS', 'SSSSSSSSSSKSSSSS', 'SSSSSSSSSSK' + 'S'.repeat(40)] } },
  'map-slam': { start: { history: '', gate: false }, grid: { history: ['DDDDDDTO', 'DDDDDDFO', 'DDDDDDFTO'], gate: [true, false] } },
  'map-bt': { start: { batteryFirst: false, reactive: false, recover: false, events: '' }, grid: { batteryFirst: [true, false], reactive: [true, false], recover: [true], events: ['TXTTTTTT', 'TTBTTTTTTT'] } },
  'map-nav': { start: { radius: 15, inflate: true, box: 'none', recover: false, active: false, sent: false }, grid: { radius: [5, 15], inflate: [true, false], box: ['none', 'open', 'gone'], recover: [false, true], active: [true], sent: [true] } },
  'grp-pick': { start: { object: 'box', tool: 'jaws', force: 6, kpa: 40, accel: 0, pressed: false, failed: [] }, grid: { object: ['box', 'egg', 'plate', 'bag'], tool: ['jaws', 'soft', 'suction'], force: [4, 8, 20], kpa: [40, 80], accel: [0, 5], pressed: both, failed: [[], ['plate:jaws'], ['bag:suction']] } },
  'grp-closure': { start: { taper: 0, hl: 0, hr: 0, mu: 0.3, pressed: false, failed: [] }, grid: { taper: [0, 15, 20], hl: [-20, -10, 0], hr: [0, 10, 20], mu: [0.3, 0.8, 1], pressed: both, failed: [[], ['15'], ['20']] } },
  'grp-detect': { start: { x: 100, y: 100, angle: 0, width: 20, pressed: false, weak: false, arms: [] }, grid: { x: [30, 60, 65], y: [30, 55, 65], angle: [0, 20, 45, 90], width: [20, 40], pressed: both, weak: both, arms: [[], ['upright'], ['flat']] } },
  'grp-cycle': { start: { error: 0, opening: 60, squeeze: 4, accel: 1, box: true, checks: true, pressed: false }, grid: { error: [-12, -6, 0, 6], opening: [52, 54, 60], squeeze: [2, 4], accel: [1, 8], box: both, checks: both, pressed: both } },
  'see3-icp': { start: { shape: 'ell', start: 0, guess: 'none', singles: 0, ran: false }, grid: { shape: ['ell', 'wall'], start: range(-180, 180, 30), guess: ['right', 'gap', 'hidden'], singles: [0, 3], ran: both } },
  'see3-marker': { start: { z: 0.8, tilt: 0, noise: 0, picture: 1, printed: 100, guess: 'none', taken: false }, grid: { z: [1, 2.5], tilt: [10, 30], noise: [0, 0.3], picture: [1, 2], printed: [90, 100], guess: ['fine', 'distance', 'tilt'], taken: both } },
  'see3-flow': { start: { turn: 0, distance: 0.3, direction: 0, size: 1, box: false, guess: 'none', rule: 'none', taken: false, estimated: false, kept: null }, grid: { turn: [0, 5], distance: [0, 0.3, 0.45], direction: [0], size: [1, 3], box: both, guess: ['none', 'turn'], rule: ['all', 'count'], taken: both, estimated: both, kept: [null, { turn: 0, distance: 0.15, direction: 0, size: 1, box: false } as never] } },
  'see3-pose': { start: { thing: 'ell', angle: 30, hidden: 0, method: 'axis', guess: 'none', ran: false }, grid: { thing: ['ell', 'bar'], angle: [30, 150], hidden: [0, 30], method: ['axis', 'fit'], guess: ['small', 'half', 'large'], ran: both } },
  'arm-impedance': { start: { stiffness: 1000, ratio: 0.7, depth: 10, speed: 5, rise: 0, delay: 0, run: false, previous: null }, grid: { stiffness: [400, 3000], ratio: [0.7], depth: [10, 15], speed: [5, 20], rise: [-5, 5], delay: [0, 10], run: [true], previous: [null, { stiffness: 400, ratio: 0.7, depth: 15, speed: 5, rise: -5, delay: 0 } as never] } },
  'arm-plan': { start: { goal: 'a', via: false, v1: 90, v2: 0, step: 5, pressed: false }, grid: { goal: ['a', 'b'], via: both, v1: [40, 90], v2: [0, 100], step: [2, 5, 20], pressed: [true] } },
  'arm-recover': { start: { check: 'both', recovery: 'stop', limit: 0, run: false }, grid: { check: ['none', 'width', 'both'], recovery: ['stop', 'same', 'look'], limit: range(0, 5, 1), run: [true] } },
  'arm-base': { start: { standoff: 0.35, heading: 3, tolerance: 0.05, look: false, run: false }, grid: { standoff: [0.23, 0.29, 0.35], heading: [3], tolerance: [0.02, 0.05, 0.1], look: both, run: [true] } },
  'sim-bounce': { start: { k: 2000, ratio: 0.2, dtMs: 1, dropped: false }, grid: { k: [2000, 5000, 20000], ratio: [0, 0.2, 1], dtMs: [1, 5], dropped: both } },
  'sim-batch': { start: { log: [] }, grid: { log: [['1:cpu:stay', '1:gpu:stay'], ['4096:gpu:stay', '4096:gpu:copy'], ['16384:gpu:stay']] } },
  'sim-agent': { start: { ka: 0, kv: 0, ran: [], tries: 0, copied: false }, grid: { ka: [0, 1, 5], kv: [0, 1, 2], ran: [[], [-0.25] as never, [0.05, -0.25] as never], tries: [0, 11], copied: both } },
  'sim-qtable': { start: { epsilon: 0.1, alpha: 0.5, gamma: 0.9, episodes: 0 }, grid: { epsilon: [0, 1], alpha: [0.5], gamma: [0.3, 0.9], episodes: [0, 20, 30, 50] } },
  'dem-teleop': { start: { elbow: 1, add: 0, delayMs: 100, speed: 45 }, grid: { elbow: [1, -1], add: [-10, 0, 10], delayMs: [0, 100, 300, 600], speed: [15, 45, 180] } },
  'dem-align': { start: { delayMs: 0, stamp: 'arrival', rule: 'latest', jointHz: 20 }, grid: { delayMs: [0, 50, 100, 200], stamp: ['arrival', 'capture'], rule: ['latest', 'nearest', 'interpolate'], jointHz: [20, 50, 100] } },
  'dem-chunk': { start: { k: 1, ensemble: false, boxMoves: false }, grid: { k: [1, 3, 4, 8, 16, 24], ensemble: both, boxMoves: both } },
  'who-separation': { start: { distance: 0.3, robot: 0.5, hand: 1, reaction: 0.1, ran: false }, grid: { distance: range(0.1, 2, 0.05), robot: range(0.05, 0.8, 0.05), hand: [0.5, 1, 1.6], reaction: [0.05, 0.1, 0.5], ran: both } },
  'who-risk': { start: { h0: 'none', h1: 'none', h2: 'none', h3: 'none', h4: 'none', h5: 'none', assessed: false }, grid: { h0: ['none', 'sign', 'a', 'b', 'remove'], h1: ['none', 'sign', 'a', 'b', 'remove'], h2: ['none', 'sign', 'a', 'b', 'remove'], h3: ['none', 'sign', 'a', 'b', 'remove'], h4: ['none', 'sign', 'a', 'b', 'remove'], h5: ['none', 'sign', 'a', 'b', 'remove'], assessed: both } },
  'who-joins': { start: { units: false, frame: false, fresh: false, still: false, ran: false }, grid: { units: both, frame: both, fresh: both, still: both, ran: both } },
  'who-mission': { start: { threshold: 0.5, retries: 0, check: 'any', marker: false, ran: false }, grid: { threshold: range(0.3, 0.9, 0.1), retries: range(0, 3, 1), check: ['none', 'any', 'width'], marker: both, ran: both } },
  's2r-randomise': { start: { mass: 'none', delay: 'none', searched: false, tried: false }, grid: { mass: ['none', 'narrow', 'wide'], delay: ['none', 'narrow', 'wide'], searched: both, tried: both } },
  's2r-replay': { start: { delay: 0, scale: 1, friction: 0, runs: [] }, grid: { delay: [0, 15, 40], scale: [1, 0.85, 0.8], friction: [0, 0.06, 0.08], runs: [[], ['quick:open', 'quick:closed'], ['slow:open', 'new:open'], ['new:open']] } },
  's2r-deploy': { start: { swapped: true, scaled: false, bits: 32, network: 18, ran: false }, grid: { swapped: both, scaled: both, bits: [32, 8, 4, 2], network: [2, 18, 40], ran: both } },
  'pol-diffuse': { start: { left: 5, steps: 4, run: false }, grid: { left: [0, 2, 5], steps: [1, 2, 4, 10, 50], run: both } },
  'pol-vla': { start: { tried: [] }, grid: { tried: [['red|robot|8'], ['scarlet|robot|32', 'lime|robot|32'], ['scarlet|text|32', 'lime|text|32']] } },
  'pol-world': { start: { data: 'gentle', kp: 2, kd: 6, real: false }, grid: { data: ['gentle', 'hard'], kp: [2, 4, 8, 16, 32, 64], kd: [2, 4, 6, 8, 12, 16], real: both } },
  'pol-eval': { start: { pair: 'apart', n: 50, a: null, b: null }, grid: { pair: ['same', 'close'], n: [10, 200], a: [2, 8, 120], b: [5, 10, 180] } },
  'rl-gradient': { start: { step: 0.05, baseline: false, extra: 0, tries: 100, ran: false }, grid: { step: [0.05, 0.2, 1, 4], baseline: both, extra: [-1, 0, 4], tries: [100, 500], ran: [true] } },
  'rl-clip': { start: { clip: 0, passes: 1, rate: 0.03, seed: 1, ran: false }, grid: { clip: [0, 0.1, 0.2, 0.5], passes: [1, 10, 40, 160], rate: [0.03, 0.1, 0.3], seed: [1, 2, 3, 4, 5], ran: [true] } },
  'rl-reward': { start: { progress: 'closer', weight: 0, atGoal: 0, effort: 0.1, living: 0, fall: 0, ran: false }, grid: { progress: ['closer', 'forward'], weight: [0, 1, 5], atGoal: [0, 0.2, 1], effort: [0, 0.1, 1], living: [-1, -0.2, 0, 0.2], fall: [0, 10], ran: [true] } },
  'rl-imitate': { start: { method: 'angles', shin: 0.2, lag: 0.05, kAngle: 10, kFoot: 400, ran: false }, grid: { method: ['angles', 'foot', 'still'], shin: [0.15, 0.2, 0.26], lag: [0, 0.05, 0.2], kAngle: [2, 10, 20], kFoot: [40, 400, 1000], ran: [true] } },
  'actuator-3d': picks(actuator),
  'board-3d': picks(board),
  'p-step': { start: { kp: 2, friction: 0.05 }, grid: { kp: [2, 6, 12], friction: [0.01, 0.3, 0.6, 0.8] } },
  'p-limits': { start: { kp: 5, ms: 1, limit: 3 }, grid: { kp: [5, 20, 30, 40], ms: [1, 60, 100], limit: [0.9, 3, 6] } },
  'feedback-loop': { start: { closed: false, sign: 1, friction: 0.05, knock: 0.2, off: 0 }, grid: { closed: [true], sign: [1, -1], friction: [0.05, 0.1], knock: [0.2, 0.3], off: [0, 4, 5] } },
  'i-hold': { start: { kp: 5, ki: 4 }, grid: { kp: [2, 8, 10, 12], ki: range(0, 20, 0.5) } },
  'i-windup': { start: { mode: 'none', held: 3, limit: 2 }, grid: { mode: ['none', 'clamp', 'freeze'], held: range(0.5, 4, 0.5), limit: [1.2, 1.5, 2, 3, 5] } },
  'd-term': { start: { kp: 2, kd: 0.1, tau: 0, on: 'measurement' }, grid: { kp: [2], kd: [0.2, 0.4, 0.6], tau: [0, 100, 400], on: ['measurement', 'error'] } },
  'ff-track': { start: { mode: 'full', mass: 0.5, move: 1, kp: 5 }, grid: { mode: ['feedback', 'gravity', 'full'], mass: [0, 0.25, 0.5, 0.75], move: [0.4, 1, 2], kp: [2, 5, 20] } },
  'safety-watchdog': { start: { ms: 0, torque: 0.3 }, grid: { ms: range(0, 500, 20), torque: [0.1, 0.3, 0.5] } },
  'state-space-gains': { start: { k1: 3, k2: 0.35, limit: 2 }, grid: { k1: [0, 0.5, 2, 3, 4], k2: range(0.3, 0.6, 0.05), limit: [2] } },
  'lqr-weights': { start: { angle: 0.1, speed: 2, torque: 1 }, grid: { angle: [0.02, 0.05, 0.1, 0.2, 0.3, 0.5], speed: [0.5, 1, 2, 4, 10], torque: [0.2, 0.5, 1, 1.5, 2, 3] } },
  'mpc-horizon': { start: { n: 25, torque: 0.2, speed: 4 }, grid: { n: [2, 5, 10, 15], torque: [0.2, 0.3], speed: [1.5, 4] } },
  'dc-motor-line': { start: { duty: 100, load: 5 }, grid: { duty: range(-100, 100, 5), load: range(0, 30, 1) } },
  'bldc-commutate': { start: { mode: 'six', rotor: 0, off: 0 }, grid: { mode: ['six', 'foc'], rotor: range(0, 359, 1), off: [-120, -60, 0, 60, 120] } },
  'steppers-servos-ramp': { start: { speed: 2, accel: 0 }, grid: { speed: range(1, 8, 0.5), accel: [0, 10, 20, 30] } },
  'steppers-servos-pulse': { start: { us: 1500, low: 1000 }, grid: { us: range(800, 2200, 10), low: [900, 1000, 1100] } },
  'gt-lift': { start: { n: 100, eta: 0.73, j: 1 }, grid: { n: [30, 50, 100, 200, 300, 400, 500], eta: [0.4, 0.73, 1], j: [0, 1, 3] } },
  'bd-push': { start: { motor: 'small', shorted: false, n: 200, eta: 70, speed: 1, accel: 0 }, grid: { motor: ['small', 'wide'], shorted: [false], n: [1, 6, 30, 200], eta: [50, 70, 95], speed: [0, 2], accel: [0, 10] } },
  'enc-quadrature': { start: { position: 0, count: 0, errors: 0 }, grid: { position: range(-4, 4, 1), count: range(-4, 4, 1), errors: [0, 1] } },
  'enc-speed': { start: { speed: 0.5, ms: 1 }, grid: { speed: [0.1, 1, 3], ms: range(1, 50, 1) } },
  'choosing-motor-bench': { start: { mass: 0.5, length: 0.2, time: 0.8, n: 20 }, grid: { mass: [0.5, 1, 1.5], length: [0.1, 0.2, 0.3], time: [0.2, 0.5, 0.8, 2], n: range(1, 100, 1) } },
  // Checked only when a packet is sent, so there is no untouched state to test.
  dynamixel: { start: null, grid: { op: ['goal', 'read'], id: [1, 2], torque: both, angle: [90, 180, 270] } },
  kicad: { start: null, grid: { amps: [1.5, 3], width: [0.25, 2], need: [0.5, 1.6], gap: [-0.1, 0.1, 0.5] } },
  'robot-hat': { start: { power: '', imu: '', servo: '', i2s: '' }, grid: { power: ['5', '7', '36'], imu: ['i2c'], servo: ['uart'], i2s: ['i2s'] } },
  mujoco: { start: { kind: 'euler', dt: 0.02, damping: 0, t: 5, ratio: 1.5 }, grid: { kind: ['euler', 'rk4'], dt: [0.02, 0.05], damping: [0, 0.5], t: [5], ratio: [0.3, 1, 3] } },
  opencv: { start: { noise: 8, blur: 1, off: 1 }, grid: { noise: [0, 20], blur: [0, 1], off: [1, 20, null] } },
  lerobot: { start: null, grid: { demos: [1, 2], pushed: both, reached: both, onCourse: both } },
  microduck: { start: { fault: 'none', at: 'sense', last: false }, grid: { fault: ['none', 'imu', 'slow'], at: ['sense', 'policy', 'act'], last: both } },
};

const modules = import.meta.glob<{ tasks: { id: string }[]; met: (s: never) => string[] }>('../../src/labs/goals/*.ts', { eager: true });
const load = (lab: string) => modules[`../../src/labs/goals/${lab}.ts`]!;

it('covers every mission file', () => {
  expect(Object.keys(labs).sort()).toEqual(Object.keys(modules).map((p) => p.split('/').at(-1)!.slice(0, -3)).sort());
});

describe.each(Object.entries(labs))('%s', (lab, { start, grid }) => {
  const { tasks, met } = load(lab);

  it('has at least three missions, none passed at the start', () => {
    expect(new Set(tasks.map((t) => t.id)).size).toBeGreaterThanOrEqual(3);
    if (start) expect(met(start as never)).toEqual([]);
  });

  it('can pass each mission', () => {
    const left = new Set(tasks.map((t) => t.id));
    const search = (keys: string[], state: Record<string, Value>) => {
      if (!left.size) return;
      const [key, ...rest] = keys;
      if (!key) { for (const id of met(state as never)) left.delete(id); return; }
      for (const value of grid[key]!) search(rest, { ...state, [key]: value });
    };
    search(Object.keys(grid), {});
    expect([...left]).toEqual([]);
  }, 60_000);
});
