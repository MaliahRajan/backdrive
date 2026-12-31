/** Simplified models of real kinds of hardware, drawn from simple solids. Not copies of a product. */
export type Role = 'compute' | 'sense' | 'control' | 'power' | 'body';
export type Vec = [number, number, number];
/** Real-world colours. A shape without one takes the colour of its part's role. */
export type Paint = 'alu' | 'steel' | 'dark' | 'black' | 'rubber' | 'white' | 'yellow' | 'orange' | 'red' | 'blue' | 'pcb' | 'gold' | 'glass';
export interface Joint {
  id: string; label: string; axis: 'x' | 'y' | 'z'; pivot: Vec; min: number; max: number; parent?: string;
  /** Joints with the same control share one slider. */
  control?: string;
  /** Slides instead of turning: units moved for each unit of the slider. */
  slide?: number;
  /** What "Move by itself" does: swing about a middle value, or spin at so many degrees a second. */
  move?: { swing?: number; phase?: number; middle?: number; spin?: number };
}

export type Shape = { /** Extra rotation in radians. */ turn?: Vec; paint?: Paint; /** The joint this shape hangs from. */ joint?: string } & (
  | { box: Vec; at?: Vec }
  /** radius, length. Lies along x (the shaft) unless `up`. */
  | { rod: [number, number]; at?: Vec; up?: boolean }
  /** ring radius, tube radius; faces along the shaft. */
  | { ring: [number, number]; at?: Vec }
  /** `count` copies of a shape spaced round the shaft. */
  | { round: number; radius: number; box: Vec; at?: Vec }
  /** A tyre with tread, hub and spokes. radius, width; the axle lies along z. */
  | { wheel: [number, number]; at: Vec }
  /** Two twisted blades of this length, lying flat. */
  | { blades: number; at: Vec }
  /** Screw heads. */
  | { screws: Vec[] }
  /** A wire through these points. Hidden while the parts are pulled apart. */
  | { cable: Vec[]; thick?: number });

export interface Part { id: string; name: string; role: Role; what: string; home: Vec; away: Vec; shapes: Shape[];
  /** Slug of the lesson that explains it. */
  lesson?: string }
export interface Challenge { id: string; button: string; task: string; answer: string[]; rebuild?: boolean }
export interface Assembly {
  parts: Part[];
  challenges: Challenge[];
  links: { name: string; wires: string; carries: string }[];
  budget: { title: string; unit: string; total: number; stages: [string, number][] };
  /** Where the camera starts, in radians. */
  view: { turn: number; tilt: number; size: number };
  /** A whole robot: a large view with a floor, starting assembled. */
  showroom?: boolean;
  joints?: Joint[];
}

export const roles: Record<Role, string> = { compute: 'Compute', sense: 'Sense', control: 'Control', power: 'Power', body: 'Mechanical' };

export const actuator: Assembly = {
  parts: [
    { id: 'cover', name: 'Back cover', role: 'body', what: 'Closes the back of the actuator and carries heat away.', home: [-1.5, 0, 0], away: [-3.2, 0, 0], shapes: [{ rod: [1, 0.16] }] },
    { id: 'board', name: 'Driver board', role: 'body', what: 'The circuit board that carries the electronics, so that only power and commands need to leave the joint.', home: [-1.2, 0, 0], away: [-2.2, 0, 0], shapes: [{ rod: [0.92, 0.07] }] },
    { id: 'connector', name: 'Connector', role: 'power', what: 'Supply wires bring the power in. A data bus brings commands from the main computer: a torque, speed or position.', home: [-1.33, -0.95, 0], away: [-2.4, -1.3, 0], shapes: [{ box: [0.22, 0.28, 0.5] }] },
    { id: 'mcu', name: 'Microcontroller', role: 'compute', what: 'Reads the sensors, decides where the magnetic field should point and repeats that many thousands of times a second.', home: [-1.12, 0.3, 0.25], away: [-1.9, 1.1, 0.4], shapes: [{ box: [0.1, 0.38, 0.38] }] },
    { id: 'gate', name: 'Gate driver', role: 'control', what: 'Turns the microcontroller’s small signals into the stronger ones that switch the power transistors.', home: [-1.12, -0.35, 0.35], away: [-1.9, 0.4, 1.4], shapes: [{ box: [0.1, 0.28, 0.28] }] },
    { id: 'switches', name: 'Six power switches', role: 'power', what: 'Three half bridges. They connect each motor wire to the supply or to ground.', home: [-1.12, 0, -0.45], away: [-1.5, -1.45, 0.9], shapes: [{ box: [0.1, 0.2, 0.22], at: [0, 0.4, 0] }, { box: [0.1, 0.2, 0.22], at: [0, 0.12, 0] }, { box: [0.1, 0.2, 0.22], at: [0, -0.16, 0] }, { box: [0.1, 0.2, 0.22], at: [0, 0.4, 0.3] }, { box: [0.1, 0.2, 0.22], at: [0, 0.12, 0.3] }, { box: [0.1, 0.2, 0.22], at: [0, -0.16, 0.3] }] },
    { id: 'angle', name: 'Angle sensor', role: 'sense', what: 'Reads a small magnet on the end of the shaft, giving a much finer angle than Hall sensors. Field-oriented control needs it.', home: [-1.06, 0, 0], away: [-1, 1, 0], shapes: [{ box: [0.1, 0.24, 0.24] }] },
    { id: 'hall', name: 'Hall sensors', role: 'sense', what: 'Three magnetic switches fixed in the stator. Together they say which 60 degree sector the rotor is in.', home: [-0.66, 0, 0], away: [-0.6, -0.9, 0], shapes: [{ round: 3, radius: 0.68, box: [0.14, 0.18, 0.18] }] },
    { id: 'stator', name: 'Coils (stator)', role: 'power', what: 'Three groups of windings, A, B and C. They stay still and make the field that pulls the rotor round.', home: [-0.2, 0, 0], away: [-0.1, 0, 0], shapes: [{ ring: [0.82, 0.1] }, { round: 9, radius: 0.66, box: [0.55, 0.26, 0.26] }] },
    { id: 'rotor', name: 'Magnet rotor', role: 'body', what: 'Permanent magnets on the shaft. This is the part that turns.', home: [-0.2, 0, 0], away: [1.2, 0, 0], shapes: [{ rod: [0.4, 0.6] }, { rod: [0.1, 1.5] }, { round: 8, radius: 0.43, box: [0.56, 0.1, 0.22] }] },
    { id: 'gearbox', name: 'Planetary gearbox', role: 'body', what: 'Trades speed for torque. With an example 10:1 ratio the output turns ten times slower than the rotor.', home: [0.55, 0, 0], away: [2.4, 0, 0], shapes: [{ ring: [0.82, 0.09] }, { rod: [0.24, 0.3] }, { round: 3, radius: 0.53, box: [0.3, 0.42, 0.42] }] },
    { id: 'output', name: 'Output flange', role: 'body', what: 'The face the next link of the robot bolts to.', home: [1.0, 0, 0], away: [3.6, 0, 0], shapes: [{ rod: [0.78, 0.2] }, { round: 6, radius: 0.55, box: [0.32, 0.14, 0.14] }] },
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the part that turns speed into torque.', answer: ['gearbox'] },
    { id: 'rebuild', button: 'Rebuild', task: 'Put the six large parts back, from the back cover to the output.', answer: ['cover', 'board', 'stator', 'rotor', 'gearbox', 'output'], rebuild: true },
    { id: 'fault', button: 'Fault', task: 'Find the fault: the controller reads Hall code 111 and will not drive the motor. Pick the part to check.', answer: ['hall'] },
    { id: 'trace', button: 'Trace', task: 'Follow six-step control: pick each part a signal passes through, from the Hall sensors to the output.', answer: ['hall', 'mcu', 'gate', 'switches', 'stator', 'rotor', 'gearbox', 'output'] },
  ],
  links: [
    { name: 'Supply', wires: 'Two power wires', carries: 'Power, into the switches' },
    { name: 'Command bus', wires: 'For example CAN or RS-485', carries: 'Torque, speed or position from the main computer' },
    { name: 'Phase wires', wires: 'Three, A, B and C', carries: 'Motor current, switches to coils' },
    { name: 'Hall signals', wires: 'Three on/off lines and their power', carries: 'Which 60 degree sector the rotor is in' },
    { name: 'Angle sensor', wires: 'A short digital link, often SPI', carries: 'A fine rotor angle' },
  ],
  budget: { title: 'One 20 kHz control period', unit: 'µs', total: 50, stages: [['Read currents and angle', 6], ['Transform the currents', 9], ['Run the two current loops', 8], ['Set the PWM', 4]] },
  view: { turn: -0.6, tilt: 0.3, size: 5.4 },
};

export const board: Assembly = {
  parts: [
    { id: 'computer', name: 'Raspberry Pi', role: 'compute', what: 'Runs the robot’s program. It has no motion sensor, servo bus or amplifier of its own.', home: [0, -0.45, 0], away: [0, -1.5, 0], shapes: [{ box: [4, 0.12, 1.9] }, { box: [0.7, 0.14, 0.7], at: [-0.4, 0.12, 0] }] },
    { id: 'header', name: '40-pin header', role: 'body', what: 'Joins the two boards: signals go across, and the HAT sends 5 V to the computer.', home: [0, -0.22, -0.78], away: [0, -0.7, 0], shapes: [{ box: [2.9, 0.34, 0.22] }] },
    { id: 'pcb', name: 'HAT circuit board', role: 'body', what: 'The add-on board itself, which keeps power and signals apart.', home: [0, 0, 0], away: [0, 0, 0], shapes: [{ box: [4, 0.09, 1.9] }] },
    { id: 'power', name: 'Motor connector', role: 'power', what: 'The board’s power input, 5 to 28 V. The same wires feed the servos, so their limit counts too.', home: [-1.72, 0.2, 0.55], away: [-1, 1.1, 0.4], shapes: [{ box: [0.45, 0.32, 0.5] }] },
    { id: 'regulator', name: 'Regulator', role: 'power', what: 'Turns the changing battery voltage into a steady 5 V for the computer.', home: [-1.05, 0.14, 0.5], away: [-0.6, 1.9, 0.5], shapes: [{ box: [0.45, 0.2, 0.45] }, { rod: [0.17, 0.3], at: [0.42, 0.06, 0], up: true }] },
    { id: 'driver', name: 'Bus driver', role: 'control', what: 'Two small buffers and a transistor that turn the single servo data wire round between sending and listening.', home: [-0.85, 0.12, -0.25], away: [-0.5, 1.4, -0.7], shapes: [{ box: [0.36, 0.14, 0.26] }, { box: [0.2, 0.12, 0.2], at: [0.4, 0, 0] }] },
    { id: 'servos', name: 'Servo connectors', role: 'control', what: 'The start of the servo chain. Each servo on it has its own ID.', home: [-1.72, 0.18, -0.4], away: [-1.3, 0.9, -0.8], shapes: [{ box: [0.4, 0.28, 0.3], at: [0, 0, 0.18] }, { box: [0.4, 0.28, 0.3], at: [0, 0, -0.18] }] },
    { id: 'imu', name: 'Motion sensor (IMU)', role: 'sense', what: 'Senses acceleration and rotation, and reports them over I²C.', home: [0.15, 0.11, 0], away: [0, 2.1, 0], shapes: [{ box: [0.55, 0.16, 0.55] }] },
    { id: 'codec', name: 'Audio codec', role: 'compute', what: 'Turns a stream of samples from I²S into sound and back. It is set up over I²C.', home: [0.9, 0.12, -0.2], away: [0.5, 1.5, -0.5], shapes: [{ box: [0.45, 0.14, 0.45] }] },
    { id: 'mic', name: 'Microphone', role: 'sense', what: 'Picks up sound for the codec to digitise.', home: [1.7, 0.14, -0.5], away: [1.1, 1.1, -0.8], shapes: [{ rod: [0.26, 0.26], up: true }] },
    { id: 'speaker', name: 'Speaker output', role: 'power', what: 'The amplified audio leaves the board here.', home: [1.72, 0.16, 0.35], away: [1.2, 0.9, 0.5], shapes: [{ box: [0.35, 0.26, 0.4] }] },
    { id: 'qwiic', name: 'Qwiic sockets', role: 'sense', what: 'Small four-wire I²C plugs for extra sensors. Which of them work depends on the Pi model.', home: [0.6, 0.15, 0.7], away: [0.4, 1, 1.1], shapes: [{ box: [0.3, 0.2, 0.22], at: [-0.25, 0, 0] }, { box: [0.3, 0.2, 0.22], at: [0.25, 0, 0] }] },
  ],
  challenges: [
    { id: 'find', button: 'Find', task: 'Pick the part that holds 5 V steady while the battery sags.', answer: ['regulator'] },
    { id: 'bring-up', button: 'Bring up', task: 'Test a new board in a safe order: pick what you check first, second, third and fourth.', answer: ['regulator', 'imu', 'servos', 'codec'] },
    { id: 'fault', button: 'Fault', task: 'Find the fault: every servo has power and its own ID, but the computer never hears a reply.', answer: ['driver'] },
    { id: 'trace', button: 'Trace', task: 'The robot tips and a servo corrects it. Pick each part on the way, from the sensor to the servo chain.', answer: ['imu', 'computer', 'driver', 'servos'] },
  ],
  links: [
    { name: 'Motor connector', wires: 'Two power wires', carries: '5 to 28 V in' },
    { name: 'I²C', wires: 'Two shared wires', carries: 'Motion sensor readings, codec settings, Qwiic sensors' },
    { name: 'Servo bus (TTL)', wires: 'One data wire, plus power', carries: 'Packets to and from servos, one side at a time' },
    { name: 'I²S', wires: 'Clock and data lines', carries: 'Audio samples' },
    { name: 'Header', wires: '40 pins', carries: '5 V to the computer, and its signals' },
  ],
  budget: { title: 'One 20 ms robot tick (50 times a second)', unit: 'ms', total: 20, stages: [['Read the motion sensor', 1], ['Read the servos', 4], ['Decide what to do', 6], ['Send new goals', 2]] },
  view: { turn: 0.45, tilt: 0.7, size: 5.2 },
};

/** What one pick does to a challenge in progress. A wrong pick in a sequence starts it again. */
export function pick(answer: string[], done: string[], id: string): { done: string[]; ok: boolean; complete: boolean } {
  if (done.length === answer.length) return { done, ok: true, complete: true };
  const ok = answer[done.length] === id;
  const next = ok ? [...done, id] : [];
  return { done: next, ok, complete: next.length === answer.length };
}

export const solved = (a: Assembly, task: string, picked: string[]) =>
  a.challenges.filter((c) => c.id === task && c.answer.join() === picked.join()).map((c) => c.id);
