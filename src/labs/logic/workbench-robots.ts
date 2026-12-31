/** Whole robots for the Workbench, drawn from simple solids. Not copies of a product; numbers are examples. */
import type { Assembly, Joint, Paint, Part, Shape, Vec } from './assemblies';

const part = (id: string, name: string, role: Part['role'], lesson: string, what: string, home: Vec, away: Vec, shapes: Shape[]): Part =>
  ({ id, name, role, lesson, what, home, away, shapes });
const Z: Vec = [0, Math.PI / 2, 0];
const box = (size: Vec, at: Vec, paint: Paint, more: { turn?: Vec; joint?: string } = {}): Shape => ({ box: size, at, paint, ...more });
const rod = (size: [number, number], at: Vec, paint: Paint, more: { up?: boolean; turn?: Vec; joint?: string } = {}): Shape => ({ rod: size, at, paint, ...more });
const screws = (xs: number[], y: number, zs: number[], joint?: string): Shape => ({ screws: xs.flatMap((x) => zs.map((z): Vec => [x, y, z])), joint });
const cable = (paint: Paint, ...points: Vec[]): Shape => ({ cable: points, paint });
/** A circuit board: the board itself, its chips and a row of pins. Lies flat, centred on `at`. */
const circuit = ([w, d]: [number, number], [x, y, z]: Vec = [0, 0, 0]): Shape[] => [
  box([w, 0.06, d], [x, y, z], 'pcb'),
  box([w * 0.3, 0.09, d * 0.36], [x - w * 0.12, y + 0.07, z], 'black'),
  box([w * 0.16, 0.07, d * 0.2], [x + w * 0.24, y + 0.06, z - d * 0.2], 'black'),
  ...Array.from({ length: 6 }, (_, i) => box([w * 0.05, 0.12, 0.05], [x - w * 0.4 + i * w * 0.16, y + 0.08, z + d * 0.4], 'gold')),
  screws([x - w * 0.43, x + w * 0.43], y + 0.05, [z - d * 0.4]),
];
/** The four wheels of the rover, each on its own joint so that it turns about its own axle. */
const wheelSet = (z: number, side: string): Shape[] => [-1.35, 1.35].map((x): Shape => ({ wheel: [0.6, 0.42], at: [x, 0, z], joint: `wheel-${side}${x > 0 ? 'f' : 'r'}` }));
const wheelJoints: Joint[] = ['l', 'r'].flatMap((side) => [-1.35, 1.35].map((x): Joint => ({
  id: `wheel-${side}${x > 0 ? 'f' : 'r'}`, control: 'wheels', label: 'Wheels (°)', axis: 'z', pivot: [x, -0.25, side === 'l' ? -1.35 : 1.35], min: -180, max: 180, move: { spin: -200 },
})));

export const rover: Assembly = {
  showroom: true,
  joints: [
    ...wheelJoints,
    { id: 'waist', label: 'Arm waist (°)', axis: 'y', pivot: [1.05, 0.3, 0], min: -90, max: 90, move: { swing: 35 } },
    { id: 'shoulder', label: 'Arm shoulder (°)', axis: 'z', pivot: [1.05, 0.55, 0], min: -45, max: 30, parent: 'waist', move: { swing: 18, phase: 1, middle: -8 } },
    { id: 'elbow', label: 'Arm elbow (°)', axis: 'z', pivot: [1.05, 1.5, 0], min: -60, max: 60, parent: 'shoulder', move: { swing: 30, phase: 2 } },
    { id: 'jaw-l', control: 'grip', label: 'Gripper opening', axis: 'z', pivot: [0, 0, 0], slide: -0.012, min: -8, max: 10, parent: 'elbow', move: { swing: 9 } },
    { id: 'jaw-r', control: 'grip', label: 'Gripper opening', axis: 'z', pivot: [0, 0, 0], slide: 0.012, min: -8, max: 10, parent: 'elbow', move: { swing: 9 } },
  ],
  parts: [
    part('chassis', 'Chassis', 'body', 'loads-materials', 'The plate everything bolts to. It has to stay stiff, or the sensors move when the arm does.', [0, 0, 0], [0, 0, 0], [box([4, 0.14, 1.9], [0, 0, 0], 'dark'), box([3.9, 0.18, 0.1], [0, -0.1, -0.9], 'alu'), box([3.9, 0.18, 0.1], [0, -0.1, 0.9], 'alu'), screws([-1.85, -0.6, 0.6, 1.85], 0.09, [-0.82, 0.82])]),
    part('left-wheels', 'Left wheels', 'body', 'wheeled-robots', 'The two wheels on one side. Driving the sides at different speeds turns the robot.', [0, -0.25, -1.35], [0, -0.3, -1.6], wheelSet(0, 'l')),
    part('right-wheels', 'Right wheels', 'body', 'wheeled-robots', 'The two wheels on the other side. Equal speeds on both sides drive straight.', [0, -0.25, 1.35], [0, -0.3, 1.6], wheelSet(0, 'r')),
    part('motors', 'Gear motors', 'power', 'dc-motor', 'A small DC motor and gearbox at each wheel. The gearbox trades speed for torque.', [0, -0.25, 0], [0, -1.6, 0], [-1.35, 1.35].flatMap((x) => [-0.75, 0.75].flatMap((z): Shape[] => [box([0.5, 0.3, 0.45], [x, 0, z], 'yellow'), rod([0.14, 0.45], [x - Math.sign(x) * 0.42, 0, z], 'steel'), rod([0.07, 0.35], [x, 0, z + Math.sign(z) * 0.36], 'steel', { turn: Z })]))),
    part('encoders', 'Wheel encoders', 'sense', 'encoders', 'Count how far each wheel has turned. The robot adds these up to estimate where it is.', [0, -0.25, 0], [0, -2.5, 0], [-1.35, 1.35].flatMap((x) => [-0.48, 0.48].flatMap((z): Shape[] => [rod([0.2, 0.03], [x, 0, z], 'black', { turn: Z }), box([0.12, 0.14, 0.08], [x, 0.2, z], 'blue')]))),
    part('battery', 'Battery', 'power', 'power-batteries', 'Stores the energy. Its voltage falls as it empties.', [-1.15, 0.32, 0], [-2.6, 0.9, 0], [box([1.1, 0.46, 1.1], [0, 0, 0], 'blue'), box([0.3, 0.48, 1.12], [0.1, 0, 0], 'yellow'), cable('red', [0.55, 0.1, 0.25], [0.85, 0.3, 0.3], [1.05, 0.02, 0.45]), cable('black', [0.55, 0.1, -0.25], [0.85, 0.25, -0.35], [1.05, -0.05, -0.45])]),
    part('estop', 'Stop switch', 'power', 'power-safety', 'Cuts motor power by hand, without asking the software.', [-1.85, 0.3, 0.75], [-3, 1.2, 1.4], [box([0.3, 0.42, 0.3], [0, 0, 0], 'yellow'), rod([0.19, 0.16], [0, 0.3, 0], 'red', { up: true }), cable('red', [0.12, -0.1, 0], [0.5, -0.12, 0], [0.7, -0.15, -0.3])]),
    part('regulator', 'Regulator', 'power', 'regulators', 'Turns the battery voltage into a steady 5 V for the computer and sensors.', [-0.25, 0.14, -0.65], [-0.8, 1.6, -1.8], [...circuit([0.55, 0.42]), rod([0.1, 0.2], [0.1, 0.14, 0.02], 'alu', { up: true })]),
    part('driver', 'Motor driver', 'control', 'gpio-pwm', 'Switches battery power to the motors, as fast and in the direction it is told.', [0.15, 0.14, 0.58], [-0.2, 2, 1.8], [...circuit([0.8, 0.55]), ...[0, 1, 2, 3, 4].map((i) => box([0.04, 0.22, 0.26], [-0.22 + i * 0.09, 0.2, 0], 'black')), cable('orange', [0.35, 0.1, 0.2], [0.8, 0.1, 0.3], [1.2, -0.3, 0.2])]),
    part('computer', 'Computer', 'compute', 'robot-computers', 'Runs the program: reads the sensors and decides what the wheels and arm do.', [0.15, 0.2, -0.15], [0, 3, -0.6], [...circuit([1.1, 0.75]), box([0.34, 0.14, 0.34], [-0.1, 0.15, 0], 'steel'), box([0.2, 0.2, 0.18], [0.52, 0.12, -0.15], 'alu'), box([0.2, 0.2, 0.18], [0.52, 0.12, 0.15], 'alu'), cable('black', [-0.5, 0.05, -0.25], [-0.65, 0.35, -0.3], [-0.68, 0.45, -0.05])]),
    part('lidar', 'Lidar', 'sense', 'range-sensors', 'A spinning distance sensor. Its readings build the map of the room.', [-0.55, 0.85, 0], [-1.2, 3.4, 0], [rod([0.38, 0.12], [0, -0.14, 0], 'alu', { up: true }), rod([0.34, 0.24], [0, 0.04, 0], 'black', { up: true }), rod([0.36, 0.05], [0, 0.04, 0], 'red', { up: true }), rod([0.06, 0.6], [0, -0.5, 0], 'steel', { up: true })]),
    part('arm', 'Arm', 'body', 'first-build', 'Two links and two servos. It reaches what is in front of the robot.', [1.05, 0.9, 0], [1.2, 2.3, 0], [
      rod([0.34, 0.18], [0, -0.75, 0], 'alu', { up: true }),
      box([0.42, 0.32, 0.46], [0, -0.45, 0], 'blue', { joint: 'waist' }), rod([0.12, 0.56], [0, -0.35, 0], 'steel', { turn: Z, joint: 'waist' }),
      box([0.14, 0.95, 0.07], [0, 0.13, -0.19], 'alu', { joint: 'shoulder' }), box([0.14, 0.95, 0.07], [0, 0.13, 0.19], 'alu', { joint: 'shoulder' }), box([0.34, 0.34, 0.3], [0, 0.6, 0], 'blue', { joint: 'shoulder' }),
      rod([0.1, 0.5], [0, 0.6, 0], 'steel', { turn: Z, joint: 'shoulder' }),
      box([1.05, 0.13, 0.07], [0.55, 0.6, -0.2], 'alu', { joint: 'elbow' }), box([1.05, 0.13, 0.07], [0.55, 0.6, 0.2], 'alu', { joint: 'elbow' }), box([0.3, 0.24, 0.3], [1, 0.6, 0], 'blue', { joint: 'elbow' }),
    ]),
    part('gripper', 'Gripper', 'control', 'grippers', 'Two jaws on a servo. The squeeze has to hold without crushing.', [2.35, 1.5, 0], [3.9, 2.4, 0], [box([0.2, 0.25, 0.6], [0, 0, 0], 'dark', { joint: 'elbow' }), box([0.45, 0.14, 0.08], [0.3, 0, -0.2], 'alu', { joint: 'jaw-l' }), box([0.45, 0.14, 0.08], [0.3, 0, 0.2], 'alu', { joint: 'jaw-r' }), box([0.16, 0.16, 0.05], [0.45, 0, -0.14], 'rubber', { joint: 'jaw-l' }), box([0.16, 0.16, 0.05], [0.45, 0, 0.14], 'rubber', { joint: 'jaw-r' })]),
    part('camera', 'Camera', 'sense', 'camera-model', 'Looks ahead, to find and measure things.', [2.05, 0.25, 0], [3.4, 0, 0], [box([0.14, 0.34, 0.66], [0, 0, 0], 'pcb'), rod([0.13, 0.1], [0.11, 0, -0.16], 'black'), rod([0.07, 0.02], [0.17, 0, -0.16], 'glass'), rod([0.13, 0.1], [0.11, 0, 0.16], 'black'), rod([0.07, 0.02], [0.17, 0, 0.16], 'glass')]),
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the part that lets a person stop the motors by hand.', answer: ['estop'] },
    { id: 'rebuild', button: 'Rebuild', task: 'Build it from the ground up: chassis, motors, battery, computer, arm.', answer: ['chassis', 'motors', 'battery', 'computer', 'arm'], rebuild: true },
    { id: 'fault', button: 'Fault', task: 'Find the fault: the robot drives, but thinks it has not moved. Pick the part to check.', answer: ['encoders'] },
    { id: 'trace', button: 'Trace', task: 'A wall is seen and the robot slows. Pick each part on the way, from the sensor to the wheels.', answer: ['lidar', 'computer', 'driver', 'motors', 'left-wheels'] },
  ],
  links: [
    { name: 'Battery leads', wires: 'Two power wires', carries: 'Power, through the stop switch to the driver and regulator' },
    { name: 'Motor wires', wires: 'Two per motor', carries: 'Switched power from the driver' },
    { name: 'Encoder wires', wires: 'Two signals and power', carries: 'Pulses as each wheel turns' },
    { name: 'Lidar cable', wires: 'For example USB or a serial link', carries: 'Distances and angles' },
  ],
  budget: { title: 'One 50 ms drive loop', unit: 'ms', total: 50, stages: [['Read encoders and lidar', 8], ['Estimate the position', 6], ['Plan and avoid', 20], ['Set motor speeds', 2]] },
  view: { turn: 0.6, tilt: 0.45, size: 6 },
};

/** A joint: a motor can lying across the arm, or standing up to turn it, with a coloured end cap. */
const can = (r: number, joint: string | undefined, up = false): Shape[] => (up
  ? [rod([r, r * 1.1], [0, 0, 0], 'white', { up: true, joint }), rod([r * 1.03, r * 0.18], [0, r * 0.3, 0], 'blue', { up: true, joint })]
  : [rod([r, r * 1.7], [0, 0, 0], 'white', { turn: Z, joint }), rod([r * 0.72, r * 1.86], [0, 0, 0], 'blue', { turn: Z, joint }), rod([r * 0.28, r * 1.94], [0, 0, 0], 'steel', { turn: Z, joint })]);

export const sixAxis: Assembly = {
  showroom: true,
  joints: [
    { id: 'j1', label: 'Joint 1: waist (°)', axis: 'y', pivot: [0, 0.45, 0], min: -170, max: 170, move: { swing: 60 } },
    { id: 'j2', label: 'Joint 2: shoulder (°)', axis: 'z', pivot: [0, 1.05, 0], min: -70, max: 70, parent: 'j1', move: { swing: 22, phase: 1 } },
    { id: 'j3', label: 'Joint 3: elbow (°)', axis: 'z', pivot: [0, 2.85, 0], min: -120, max: 90, parent: 'j2', move: { swing: 35, phase: 2, middle: -15 } },
    { id: 'j4', label: 'Joint 4: forearm roll (°)', axis: 'x', pivot: [1.6, 2.85, 0], min: -170, max: 170, parent: 'j3', move: { swing: 70, phase: 0.5 } },
    { id: 'j5', label: 'Joint 5: wrist pitch (°)', axis: 'z', pivot: [2.05, 2.85, 0], min: -110, max: 110, parent: 'j4', move: { swing: 45, phase: 3 } },
    { id: 'j6', label: 'Joint 6: wrist roll (°)', axis: 'x', pivot: [2.45, 2.85, 0], min: -180, max: 180, parent: 'j5', move: { swing: 120, phase: 1.5 } },
  ],
  parts: [
    part('base', 'Base', 'body', 'mechanical-assembly', 'Bolts the arm down. A loose base makes every measurement wrong.', [0, 0, 0], [0, -0.8, 0], [rod([0.95, 0.16], [0, -0.08, 0], 'dark', { up: true }), rod([0.68, 0.24], [0, 0.08, 0], 'alu', { up: true }), { screws: [0, 1, 2, 3, 4, 5].map((i): Vec => [0.82 * Math.cos((i * Math.PI) / 3), 0.02, 0.82 * Math.sin((i * Math.PI) / 3)]) }]),
    part('j1', 'Joint 1: waist', 'power', 'joints-dof', 'Turns the whole arm about an upright axis.', [0, 0.45, 0], [0, 0.1, 0], can(0.55, 'j1', true)),
    part('j2', 'Joint 2: shoulder', 'power', 'gearing-torque', 'Carries the most torque, because the whole arm hangs out from it.', [0, 1.05, 0], [0, 0.6, -1.2], can(0.45, 'j1')),
    part('upper', 'Upper arm', 'body', 'loads-materials', 'The first long link. If it bends, the hand is not where the sums say.', [0, 1.95, 0], [0, 1.3, 0], [box([0.34, 1.45, 0.3], [0, 0, 0], 'white', { joint: 'j2' }), box([0.36, 0.7, 0.32], [0, 0, 0], 'alu', { joint: 'j2' }), screws([-0.1, 0.1], 0.4, [0.17], 'j2')]),
    part('j3', 'Joint 3: elbow', 'power', 'backdrivability', 'Folds the arm. A joint you can push by hand is called backdrivable.', [0, 2.85, 0], [0, 2.5, -1.2], can(0.38, 'j2')),
    part('forearm', 'Forearm', 'body', 'forward-kinematics', 'The second long link. With the upper arm it decides how far the hand reaches.', [0.75, 2.85, 0], [1.1, 3, 0], [box([1.25, 0.26, 0.24], [0, 0, 0], 'white', { joint: 'j3' }), box([0.6, 0.28, 0.26], [0, 0, 0], 'alu', { joint: 'j3' })]),
    part('j4', 'Joint 4: forearm roll', 'power', 'inverse-geometry', 'The first of the three wrist joints, which set which way the hand points.', [1.6, 2.85, 0], [2.3, 3.6, 0], [rod([0.26, 0.4], [0, 0, 0], 'white', { joint: 'j3' }), rod([0.27, 0.1], [0.12, 0, 0], 'blue', { joint: 'j4' }), box([0.08, 0.08, 0.56], [0.12, 0, 0], 'steel', { joint: 'j4' })]),
    part('j5', 'Joint 5: wrist pitch', 'power', 'singularities', 'Tilts the hand. When it lines up joints 4 and 6, the arm loses a direction.', [2.05, 2.85, 0], [3.1, 4, -0.8], can(0.22, 'j4')),
    part('j6', 'Joint 6: wrist roll', 'power', 'jacobians', 'Spins the hand about its own axis.', [2.45, 2.85, 0], [3.9, 4, 0], [rod([0.2, 0.3], [0, 0, 0], 'white', { joint: 'j5' }), rod([0.21, 0.07], [0.08, 0, 0], 'blue', { joint: 'j6' })]),
    part('encoders', 'Joint encoders', 'sense', 'encoders', 'Read the angle of each joint. Without them the arm cannot know its pose.', [0, 0, 0], [0, 0, 1.8], [rod([0.2, 0.08], [0, 1.05, 0.48], 'pcb', { turn: Z, joint: 'j1' }), rod([0.17, 0.08], [0, 2.85, 0.42], 'pcb', { turn: Z, joint: 'j2' }), rod([0.1, 0.08], [2.05, 2.85, 0.25], 'pcb', { turn: Z, joint: 'j4' })]),
    part('force', 'Force sensor', 'sense', 'force-touch', 'Sits at the wrist and measures what the hand is pressing with.', [2.7, 2.85, 0], [4.8, 3.4, 0], [rod([0.24, 0.12], [0, 0, 0], 'gold', { joint: 'j6' })]),
    part('gripper', 'Gripper', 'control', 'grasp-geometry', 'Where the fingers touch decides whether the object can slip or twist out.', [3, 2.85, 0], [5.9, 3, 0], [box([0.2, 0.55, 0.3], [0, 0, 0], 'dark', { joint: 'j6' }), box([0.5, 0.1, 0.16], [0.3, 0.2, 0], 'alu', { joint: 'j6' }), box([0.5, 0.1, 0.16], [0.3, -0.2, 0], 'alu', { joint: 'j6' }), box([0.18, 0.05, 0.18], [0.45, 0.13, 0], 'rubber', { joint: 'j6' }), box([0.18, 0.05, 0.18], [0.45, -0.13, 0], 'rubber', { joint: 'j6' })]),
    part('controller', 'Controller', 'compute', 'ros2-control', 'Sends each joint its goal many times a second and watches the answers.', [-1.8, 0.2, 0], [-3, 0.2, 0], [box([1, 0.7, 1.1], [0, 0, 0], 'dark'), box([0.02, 0.4, 0.7], [0.51, 0.05, 0], 'black'), rod([0.05, 0.04], [0.53, 0.18, -0.2], 'blue'), rod([0.09, 0.08], [0.3, 0.38, 0.3], 'red', { up: true }), cable('black', [0.5, -0.15, 0.2], [0.8, -0.35, 0.3], [1.1, -0.25, 0.1])]),
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the joint that carries the most torque with the arm stretched out.', answer: ['j2'] },
    { id: 'rebuild', button: 'Rebuild', task: 'Build the arm outwards: base, waist, shoulder, upper arm, elbow, forearm.', answer: ['base', 'j1', 'j2', 'upper', 'j3', 'forearm'], rebuild: true },
    { id: 'fault', button: 'Fault', task: 'Find the fault: the arm moves, but cannot tell it has hit the table. Pick the part to check.', answer: ['force'] },
    { id: 'trace', button: 'Trace', task: 'A goal angle for the elbow: pick who sends it, what turns, and what reports back.', answer: ['controller', 'j3', 'encoders', 'controller'] },
  ],
  links: [
    { name: 'Joint bus', wires: 'A shared data pair and power', carries: 'Goals out, angles and currents back' },
    { name: 'Wrist cable', wires: 'Thin signal wires', carries: 'Force readings and gripper commands' },
    { name: 'Mains or battery supply', wires: 'Two heavy wires', carries: 'Power for all the joints' },
  ],
  budget: { title: 'One 10 ms control tick', unit: 'ms', total: 10, stages: [['Read the joints', 2], ['Solve the next pose', 3], ['Check limits', 1], ['Send the goals', 1.5]] },
  view: { turn: 0.5, tilt: 0.3, size: 6 },
};

const corners: [string, string, number, number][] = [['fl', 'Front left', 1.5, -1], ['fr', 'Front right', 1.5, 1], ['rl', 'Rear left', -1.5, -1], ['rr', 'Rear right', -1.5, 1]];

/** Diagonal legs swing together, which is a trot. */
const legJoints: Joint[] = corners.flatMap(([id, name, x, z]): Joint[] => {
  const phase = id === 'fl' || id === 'rr' ? 0 : Math.PI;
  return [
    { id: `hip-${id}`, label: `${name} hip (°)`, axis: 'z', pivot: [x, -0.3, z * 1.15], min: -40, max: 40, move: { swing: 20, phase } },
    { id: `knee-${id}`, label: `${name} knee (°)`, axis: 'z', pivot: [x - 0.45, -1.23, z * 1.15], min: -45, max: 45, parent: `hip-${id}`, move: { swing: 22, phase: phase + Math.PI / 2 } },
  ];
});

export const dog: Assembly = {
  showroom: true,
  joints: legJoints,
  parts: [
    part('body', 'Body frame', 'body', 'centre-of-mass', 'Holds everything. Where its weight sits decides which feet can be lifted.', [0, 0, 0], [0, 0, 0], [box([3.4, 0.55, 1.25], [0, 0, 0], 'white'), box([2.2, 0.2, 1.3], [0, -0.06, 0], 'blue'), box([3.42, 0.1, 1.27], [0, 0.24, 0], 'dark'), screws([-1.55, -0.5, 0.5, 1.55], 0.3, [-0.5, 0.5])]),
    ...corners.map(([id, name, x, z]) => part(`hip-${id}`, `${name} hip`, 'power', 'joints-dof', 'Two motors: one swings the leg out, one swings it forward and back.', [x, -0.1, z * 0.9], [x * 0.3, 0.4, z * 1.4], [rod([0.3, 0.45], [0, 0, 0], 'dark', { turn: Z }), rod([0.2, 0.5], [0, 0, 0], 'blue', { turn: Z }), rod([0.24, 0.5], [0.15, 0, 0], 'black')])),
    ...corners.map(([id, name, x, z]) => part(`leg-${id}`, `${name} leg`, 'body', 'gaits', 'Thigh, knee motor, shin and foot. The order the four lift in is the gait.', [x, -0.75, z * 1.15], [x * 0.5, -1.2, z * 1.6], [
      box([0.26, 1, 0.2], [-0.22, 0, 0], 'white', { turn: [0, 0, -0.45], joint: `hip-${id}` }),
      rod([0.13, 0.26], [0, 0.45, 0], 'steel', { turn: Z, joint: `hip-${id}` }),
      rod([0.2, 0.3], [-0.45, -0.48, 0], 'dark', { turn: Z, joint: `knee-${id}` }),
      rod([0.09, 0.34], [-0.45, -0.48, 0], 'blue', { turn: Z, joint: `knee-${id}` }),
      box([0.15, 1, 0.13], [-0.22, -0.92, 0], 'alu', { turn: [0, 0, 0.45], joint: `knee-${id}` }),
      rod([0.16, 0.18], [0, -1.38, 0], 'rubber', { up: true, joint: `knee-${id}` }),
    ])),
    part('battery', 'Battery', 'power', 'power-batteries', 'Sits low and central, so it does not tip the robot.', [-0.2, -0.3, 0], [-0.3, 2.6, 0], [box([1.6, 0.24, 0.8], [0, 0, 0], 'black'), box([0.2, 0.26, 0.82], [0.6, 0, 0], 'yellow')]),
    part('imu', 'Motion sensor (IMU)', 'sense', 'imu', 'Senses tilt and turning. Balance depends on it.', [0.2, 0.34, 0], [0.3, 1.7, 0], circuit([0.42, 0.42])),
    part('computer', 'Computer', 'compute', 'onnx', 'Runs the walking policy and sends the joint targets.', [-0.75, 0.34, 0], [-1.6, 1.6, 0], [...circuit([0.95, 0.8]), box([0.4, 0.14, 0.4], [-0.1, 0.15, 0], 'steel'), ...[0, 1, 2, 3].map((i) => box([0.04, 0.1, 0.4], [-0.24 + i * 0.1, 0.26, 0], 'alu'))]),
    part('bus', 'Motor bus', 'control', 'can-rs485', 'The shared wires from the computer to all twelve motors.', [0, 0.32, 0], [0, 0.9, 0], [cable('orange', [-1.5, 0.02, 0], [-0.5, 0.12, 0.3], [0.5, 0.12, -0.3], [1.5, 0.02, 0]), ...[-1.5, 1.5].map((x) => cable('orange', [x, -0.3, -0.85], [x, 0.05, -0.5], [x, 0.08, 0], [x, 0.05, 0.5], [x, -0.3, 0.85])), box([0.3, 0.08, 0.3], [0, 0.06, 0], 'black')]),
    part('lidar', 'Lidar', 'sense', 'occupancy-maps', 'Measures distances all round, to map and avoid things.', [1.1, 0.52, 0], [2.3, 1.6, 0], [rod([0.34, 0.1], [0, -0.14, 0], 'alu', { up: true }), rod([0.3, 0.24], [0, 0.03, 0], 'black', { up: true }), rod([0.31, 0.05], [0, 0.03, 0], 'blue', { up: true })]),
    part('camera', 'Camera', 'sense', 'stereo-depth', 'Looks ahead. Two views side by side give depth.', [1.78, 0.03, 0], [3.2, 0.2, 0], [box([0.14, 0.3, 0.82], [0, 0, 0], 'black'), rod([0.1, 0.1], [0.11, 0, -0.22], 'steel'), rod([0.06, 0.02], [0.17, 0, -0.22], 'glass'), rod([0.1, 0.1], [0.11, 0, 0.22], 'steel'), rod([0.06, 0.02], [0.17, 0, 0.22], 'glass')]),
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the sensor the robot balances with.', answer: ['imu'] },
    { id: 'rebuild', button: 'Rebuild', task: 'Put the front left leg on: body, hip, leg, then the bus that drives it.', answer: ['body', 'hip-fl', 'leg-fl', 'bus'], rebuild: true },
    { id: 'fault', button: 'Fault', task: 'Find the fault: every motor answers only now and then, on all four legs. Pick the part to check.', answer: ['bus'] },
    { id: 'trace', button: 'Trace', task: 'The robot is pushed and steps to catch itself. Pick each part on the way, from sensor to leg.', answer: ['imu', 'computer', 'bus', 'hip-fr', 'leg-fr'] },
  ],
  links: [
    { name: 'Motor bus', wires: 'A data pair, for example CAN or RS-485', carries: 'Joint targets out, angles back' },
    { name: 'Power rail', wires: 'Two heavy wires', carries: 'Battery power to the twelve motors' },
    { name: 'IMU link', wires: 'A short digital link', carries: 'Acceleration and turning rates' },
  ],
  budget: { title: 'One 20 ms walking step (50 times a second)', unit: 'ms', total: 20, stages: [['Read IMU and joints', 5], ['Run the policy', 4], ['Send joint targets', 3]] },
  view: { turn: 0.6, tilt: 0.35, size: 6 },
};

/** The four arms of the frame run diagonally; motors sit at their ends. */
const ends: [number, number][] = [[1.6, -1.6], [1.6, 1.6], [-1.6, -1.6], [-1.6, 1.6]];
const atEnds = (y: number, make: (at: Vec, i: number) => Shape[]) => ends.flatMap(([x, z], i) => make([x, y, z], i));

export const drone: Assembly = {
  showroom: true,
  joints: ends.map(([x, z], i): Joint => ({ id: `prop-${i}`, control: 'props', label: 'Propellers (°)', axis: 'y', pivot: [x, 0.52, z], min: -180, max: 180, move: { spin: x * z > 0 ? 900 : -900 } })),
  parts: [
    part('frame', 'Frame', 'body', 'loads-materials', 'Two arms and a centre plate. It must be light and stiff.', [0, 0, 0], [0, 0, 0], [box([4.5, 0.12, 0.24], [0, 0, 0], 'dark', { turn: [0, Math.PI / 4, 0] }), box([4.5, 0.12, 0.24], [0, 0, 0], 'dark', { turn: [0, -Math.PI / 4, 0] }), box([1.4, 0.1, 1.4], [0, 0.04, 0], 'black'), box([1.2, 0.08, 1.2], [0, -0.1, 0], 'alu'), screws([-0.55, 0.55], 0.11, [-0.55, 0.55])]),
    part('motors', 'Four motors', 'power', 'brushless-motor', 'Brushless motors. Changing their speeds tilts, turns and lifts the drone.', [0, 0.25, 0], [0, 1.2, 0], atEnds(0, (at) => [rod([0.28, 0.2], at, 'steel', { up: true }), rod([0.24, 0.14], [at[0], at[1] + 0.16, at[2]], 'orange', { up: true }), rod([0.05, 0.14], [at[0], at[1] + 0.26, at[2]], 'alu', { up: true })])),
    part('props', 'Propellers', 'body', 'force-speed-torque', 'Push air down. Two turn each way, so the twisting cancels.', [0, 0.52, 0], [0, 2.4, 0], atEnds(0, (at, i) => [{ blades: 1.8, at, paint: i < 2 ? 'orange' : 'black', joint: `prop-${i}` }])),
    part('escs', 'Speed controllers', 'control', 'interrupts-timers', 'One per motor. Each switches the three motor wires at exactly timed moments.', [0, 0.02, 0], [0, -1.2, 0], ends.flatMap(([x, z]): Shape[] => [box([0.52, 0.1, 0.3], [x * 0.6, 0.13, z * 0.6], 'blue', { turn: [0, x * z > 0 ? -Math.PI / 4 : Math.PI / 4, 0] }), cable('black', [x * 0.68, 0.14, z * 0.68], [x * 0.84, 0.22, z * 0.84], [x * 0.95, 0.14, z * 0.95])])),
    part('battery', 'Battery', 'power', 'power-batteries', 'Usually the heaviest part, so it sits at the centre.', [0, -0.38, 0], [0, -2.3, 0], [box([1.6, 0.42, 0.7], [0, 0, 0], 'blue'), box([0.18, 0.46, 0.74], [-0.45, 0, 0], 'black'), box([0.18, 0.46, 0.74], [0.45, 0, 0], 'black'), cable('red', [-0.8, 0.1, 0.15], [-1, 0.35, 0.2], [-0.55, 0.45, 0.2]), cable('black', [-0.8, 0.1, -0.15], [-1, 0.35, -0.2], [-0.55, 0.45, -0.2])]),
    part('flight', 'Flight controller', 'compute', 'firmware', 'A small computer that reads the sensors and sets the four motor speeds hundreds of times a second.', [0, 0.18, 0], [-1.4, 1.9, 0], circuit([0.8, 0.8])),
    part('imu', 'Motion sensor (IMU)', 'sense', 'complementary-filter', 'Gyroscope and accelerometer. Their readings are blended into the tilt angle.', [0, 0.34, 0], [0, 3.4, 0], [box([0.3, 0.08, 0.3], [0, 0, 0], 'gold'), box([0.18, 0.06, 0.18], [0, 0.07, 0], 'black')]),
    part('receiver', 'Radio receiver', 'sense', 'serial-buses', 'Hears the pilot’s commands and passes them on over a serial line.', [-0.65, 0.22, 0], [-2.8, 0.8, 0], [box([0.34, 0.14, 0.5], [0, 0, 0], 'red'), cable('black', [-0.15, 0.05, 0.15], [-0.3, 0.45, 0.25], [-0.4, 0.75, 0.4]), cable('black', [-0.15, 0.05, -0.15], [-0.3, 0.45, -0.25], [-0.4, 0.75, -0.4])]),
    part('camera', 'Camera', 'sense', 'visual-odometry', 'Watches the scene. How it shifts between frames says how the drone moved.', [0.8, -0.02, 0], [2.8, -0.2, 0], [box([0.2, 0.3, 0.45], [0, 0, 0], 'black'), rod([0.12, 0.14], [0.14, 0, 0], 'steel'), rod([0.08, 0.02], [0.22, 0, 0], 'glass')]),
    part('ranger', 'Height sensor', 'sense', 'range-sensors', 'Points down and measures the distance to the ground.', [0.35, -0.65, 0], [1.4, -2.2, 0], [box([0.4, 0.08, 0.28], [0, 0, 0], 'pcb'), rod([0.08, 0.09], [-0.09, -0.07, 0], 'steel', { up: true }), rod([0.08, 0.09], [0.09, -0.07, 0], 'steel', { up: true })]),
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the part that measures how high above the ground the drone is.', answer: ['ranger'] },
    { id: 'rebuild', button: 'Rebuild', task: 'Build it with the propellers last: frame, motors, speed controllers, flight controller, battery, propellers.', answer: ['frame', 'motors', 'escs', 'flight', 'battery', 'props'], rebuild: true },
    { id: 'fault', button: 'Fault', task: 'Find the fault: sitting level and still, the drone reports that it is rolling. Pick the part to check.', answer: ['imu'] },
    { id: 'trace', button: 'Trace', task: 'The pilot pushes the stick. Pick each part on the way, from the radio to the air.', answer: ['receiver', 'flight', 'escs', 'motors', 'props'] },
  ],
  links: [
    { name: 'Power leads', wires: 'Two heavy wires per speed controller', carries: 'Battery power' },
    { name: 'Motor wires', wires: 'Three per motor', carries: 'Switched phases' },
    { name: 'Throttle lines', wires: 'One signal per speed controller', carries: 'How fast to turn' },
    { name: 'Receiver link', wires: 'A serial line', carries: 'The pilot’s stick positions' },
  ],
  budget: { title: 'One 2 ms flight loop (500 times a second)', unit: 'ms', total: 2, stages: [['Read the IMU', 0.3], ['Estimate the tilt', 0.3], ['Run the controllers', 0.5], ['Set the motors', 0.2]] },
  view: { turn: 0.6, tilt: 0.55, size: 6 },
};
