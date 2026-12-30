/** Whole robots for the Workbench, drawn from simple solids. Not copies of a product; numbers are examples. */
import type { Assembly, Part, Shape, Vec } from './assemblies';

const part = (id: string, name: string, role: Part['role'], lesson: string, what: string, home: Vec, away: Vec, shapes: Shape[]): Part =>
  ({ id, name, role, lesson, what, home, away, shapes });
const Z: Vec = [0, Math.PI / 2, 0];
/** A pair of wheels on one side, axles across the robot. */
const wheels = (xs: number[]): Shape[] => xs.flatMap((x): Shape[] => [{ rod: [0.55, 0.35], at: [x, 0, 0], turn: Z }, { rod: [0.14, 0.45], at: [x, 0, 0], turn: Z }]);

export const rover: Assembly = {
  parts: [
    part('chassis', 'Chassis', 'body', 'loads-materials', 'The plate everything bolts to. It has to stay stiff, or the sensors move when the arm does.', [0, 0, 0], [0, 0, 0], [{ box: [4, 0.18, 2] }]),
    part('left-wheels', 'Left wheels', 'body', 'wheeled-robots', 'The two wheels on one side. Driving the sides at different speeds turns the robot.', [0, -0.25, -1.35], [0, -0.3, -1.6], wheels([-1.35, 1.35])),
    part('right-wheels', 'Right wheels', 'body', 'wheeled-robots', 'The two wheels on the other side. Equal speeds on both sides drive straight.', [0, -0.25, 1.35], [0, -0.3, 1.6], wheels([-1.35, 1.35])),
    part('motors', 'Gear motors', 'power', 'dc-motor', 'A small DC motor and gearbox at each wheel. The gearbox trades speed for torque.', [0, -0.25, 0], [0, -1.6, 0], [-1.35, 1.35].flatMap((x): Shape[] => [-0.65, 0.65].map((z): Shape => ({ box: [0.55, 0.3, 0.6], at: [x, 0, z] })))),
    part('encoders', 'Wheel encoders', 'sense', 'encoders', 'Count how far each wheel has turned. The robot adds these up to estimate where it is.', [0, -0.25, 0], [0, -2.5, 0], [-1.35, 1.35].flatMap((x): Shape[] => [-0.28, 0.28].map((z): Shape => ({ rod: [0.2, 0.08], at: [x, 0, z], turn: Z })))),
    part('battery', 'Battery', 'power', 'power-batteries', 'Stores the energy. Its voltage falls as it empties.', [-1.1, 0.35, 0], [-2.6, 0.9, 0], [{ box: [1.2, 0.5, 1.2] }]),
    part('estop', 'Stop switch', 'power', 'power-safety', 'Cuts motor power by hand, without asking the software.', [-1.85, 0.4, 0.75], [-3, 1.2, 1.4], [{ box: [0.25, 0.3, 0.25] }, { rod: [0.17, 0.22], at: [0, 0.25, 0], up: true }]),
    part('regulator', 'Regulator', 'power', 'regulators', 'Turns the battery voltage into a steady 5 V for the computer and sensors.', [-0.2, 0.22, -0.65], [-0.8, 1.6, -1.8], [{ box: [0.5, 0.22, 0.45] }]),
    part('driver', 'Motor driver', 'control', 'gpio-pwm', 'Switches battery power to the motors, as fast and in the direction it is told.', [0.15, 0.24, 0.6], [-0.2, 2, 1.8], [{ box: [0.75, 0.26, 0.55] }]),
    part('computer', 'Computer', 'compute', 'robot-computers', 'Runs the program: reads the sensors and decides what the wheels and arm do.', [0.2, 0.26, -0.15], [0, 3, -0.6], [{ box: [1.1, 0.14, 0.75] }, { box: [0.3, 0.12, 0.3], at: [0, 0.13, 0] }]),
    part('lidar', 'Lidar', 'sense', 'range-sensors', 'A spinning distance sensor. Its readings build the map of the room.', [-0.55, 0.85, 0], [-1.2, 3.4, 0], [{ rod: [0.34, 0.3], up: true }, { rod: [0.08, 0.6], at: [0, -0.4, 0], up: true }]),
    part('arm', 'Arm', 'body', 'first-build', 'Two links and two servos. It reaches what is in front of the robot.', [1.05, 0.9, 0], [1.2, 2.3, 0], [{ box: [0.4, 0.35, 0.5], at: [0, -0.6, 0] }, { box: [0.18, 1.1, 0.18] }, { rod: [0.17, 0.4], at: [0, 0.6, 0], turn: Z }, { box: [1.1, 0.16, 0.16], at: [0.55, 0.6, 0] }]),
    part('gripper', 'Gripper', 'control', 'grippers', 'Two jaws on a servo. The squeeze has to hold without crushing.', [2.35, 1.5, 0], [3.9, 2.4, 0], [{ box: [0.2, 0.25, 0.55] }, { box: [0.45, 0.14, 0.1], at: [0.3, 0, -0.2] }, { box: [0.45, 0.14, 0.1], at: [0.3, 0, 0.2] }]),
    part('camera', 'Camera', 'sense', 'camera-model', 'Looks ahead, to find and measure things.', [2.05, 0.3, 0], [3.4, 0, 0], [{ box: [0.16, 0.34, 0.6] }, { rod: [0.11, 0.12], at: [0.12, 0, 0] }]),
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
  view: { turn: 0.6, tilt: 0.45, size: 6, apart: 20 },
};

/** A joint: a motor can lying across the arm, or standing up to turn it. */
const joint = (r: number, up = false): Shape[] => (up ? [{ rod: [r, r * 1.1], up: true }] : [{ rod: [r, r * 1.8], turn: Z }]);

export const sixAxis: Assembly = {
  parts: [
    part('base', 'Base', 'body', 'mechanical-assembly', 'Bolts the arm down. A loose base makes every measurement wrong.', [0, 0, 0], [0, -0.8, 0], [{ rod: [0.9, 0.3], up: true }, { round: 6, radius: 0.72, box: [0.12, 0.12, 0.12], turn: [0, 0, Math.PI / 2], at: [0, 0.18, 0] }]),
    part('j1', 'Joint 1: waist', 'power', 'joints-dof', 'Turns the whole arm about an upright axis.', [0, 0.45, 0], [0, 0.1, 0], joint(0.55, true)),
    part('j2', 'Joint 2: shoulder', 'power', 'gearing-torque', 'Carries the most torque, because the whole arm hangs out from it.', [0, 1.05, 0], [0, 0.6, -1.2], joint(0.45)),
    part('upper', 'Upper arm', 'body', 'loads-materials', 'The first long link. If it bends, the hand is not where the sums say.', [0, 1.95, 0], [0, 1.3, 0], [{ box: [0.34, 1.45, 0.3] }]),
    part('j3', 'Joint 3: elbow', 'power', 'backdrivability', 'Folds the arm. A joint you can push by hand is called backdrivable.', [0, 2.85, 0], [0, 2.5, -1.2], joint(0.38)),
    part('forearm', 'Forearm', 'body', 'forward-kinematics', 'The second long link. With the upper arm it decides how far the hand reaches.', [0.75, 2.85, 0], [1.1, 3, 0], [{ box: [1.25, 0.26, 0.24] }]),
    part('j4', 'Joint 4: forearm roll', 'power', 'inverse-geometry', 'The first of the three wrist joints, which set which way the hand points.', [1.6, 2.85, 0], [2.3, 3.6, 0], [{ rod: [0.26, 0.4] }]),
    part('j5', 'Joint 5: wrist pitch', 'power', 'singularities', 'Tilts the hand. When it lines up joints 4 and 6, the arm loses a direction.', [2.05, 2.85, 0], [3.1, 4, -0.8], joint(0.22)),
    part('j6', 'Joint 6: wrist roll', 'power', 'jacobians', 'Spins the hand about its own axis.', [2.45, 2.85, 0], [3.9, 4, 0], [{ rod: [0.2, 0.3] }]),
    part('encoders', 'Joint encoders', 'sense', 'encoders', 'Read the angle of each joint. Without them the arm cannot know its pose.', [0, 0, 0], [0, 0, 1.8], [{ rod: [0.2, 0.08], at: [0, 1.05, 0.46], turn: Z }, { rod: [0.17, 0.08], at: [0, 2.85, 0.4], turn: Z }, { rod: [0.1, 0.08], at: [2.05, 2.85, 0.24], turn: Z }]),
    part('force', 'Force sensor', 'sense', 'force-touch', 'Sits at the wrist and measures what the hand is pressing with.', [2.7, 2.85, 0], [4.8, 3.4, 0], [{ rod: [0.24, 0.12] }]),
    part('gripper', 'Gripper', 'control', 'grasp-geometry', 'Where the fingers touch decides whether the object can slip or twist out.', [3, 2.85, 0], [5.9, 3, 0], [{ box: [0.2, 0.55, 0.3] }, { box: [0.5, 0.1, 0.16], at: [0.3, 0.2, 0] }, { box: [0.5, 0.1, 0.16], at: [0.3, -0.2, 0] }]),
    part('controller', 'Controller', 'compute', 'ros2-control', 'Sends each joint its goal many times a second and watches the answers.', [-1.8, 0.2, 0], [-3, 0.2, 0], [{ box: [1, 0.7, 1.1] }]),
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
  view: { turn: 0.5, tilt: 0.3, size: 6, apart: 20 },
};

const corners: [string, string, number, number][] = [['fl', 'Front left', 1.5, -1], ['fr', 'Front right', 1.5, 1], ['rl', 'Rear left', -1.5, -1], ['rr', 'Rear right', -1.5, 1]];

export const dog: Assembly = {
  parts: [
    part('body', 'Body frame', 'body', 'centre-of-mass', 'Holds everything. Where its weight sits decides which feet can be lifted.', [0, 0, 0], [0, 0, 0], [{ box: [3.4, 0.6, 1.3] }]),
    ...corners.map(([id, name, x, z]) => part(`hip-${id}`, `${name} hip`, 'power', 'joints-dof', 'Two motors: one swings the leg out, one swings it forward and back.', [x, -0.1, z * 0.9], [x * 0.3, 0.4, z * 1.4], [{ rod: [0.3, 0.45], turn: Z }, { rod: [0.24, 0.5], at: [0.15, 0, 0] }])),
    ...corners.map(([id, name, x, z]) => part(`leg-${id}`, `${name} leg`, 'body', 'gaits', 'Thigh, knee motor, shin and foot. The order the four lift in is the gait.', [x, -0.75, z * 1.15], [x * 0.5, -1.2, z * 1.6], [{ box: [0.24, 1, 0.2], at: [-0.22, 0, 0], turn: [0, 0, -0.45] }, { rod: [0.2, 0.3], at: [-0.45, -0.48, 0], turn: Z }, { box: [0.16, 1, 0.14], at: [-0.22, -0.92, 0], turn: [0, 0, 0.45] }, { rod: [0.15, 0.18], at: [0, -1.38, 0], up: true }])),
    part('battery', 'Battery', 'power', 'power-batteries', 'Sits low and central, so it does not tip the robot.', [-0.2, -0.15, 0], [-0.3, 2.6, 0], [{ box: [1.6, 0.34, 0.8] }]),
    part('imu', 'Motion sensor (IMU)', 'sense', 'imu', 'Senses tilt and turning. Balance depends on it.', [0.2, 0.36, 0], [0.3, 1.7, 0], [{ box: [0.35, 0.12, 0.35] }]),
    part('computer', 'Computer', 'compute', 'onnx', 'Runs the walking policy and sends the joint targets.', [-0.75, 0.42, 0], [-1.6, 1.6, 0], [{ box: [0.9, 0.2, 0.8] }]),
    part('bus', 'Motor bus', 'control', 'can-rs485', 'The shared wires from the computer to all twelve motors.', [0, 0.32, 0], [0, 0.9, 0], [{ box: [3, 0.06, 0.1] }, { box: [0.08, 0.06, 1.4], at: [1.5, 0, 0] }, { box: [0.08, 0.06, 1.4], at: [-1.5, 0, 0] }]),
    part('lidar', 'Lidar', 'sense', 'occupancy-maps', 'Measures distances all round, to map and avoid things.', [1.1, 0.55, 0], [2.3, 1.6, 0], [{ rod: [0.3, 0.3], up: true }]),
    part('camera', 'Camera', 'sense', 'stereo-depth', 'Looks ahead. Two views side by side give depth.', [1.78, 0.05, 0], [3.2, 0.2, 0], [{ box: [0.14, 0.28, 0.8] }, { rod: [0.09, 0.1], at: [0.11, 0, -0.22] }, { rod: [0.09, 0.1], at: [0.11, 0, 0.22] }]),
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
  view: { turn: 0.6, tilt: 0.35, size: 6, apart: 20 },
};

/** The four arms of the frame run diagonally; motors sit at their ends. */
const ends: [number, number][] = [[1.6, -1.6], [1.6, 1.6], [-1.6, -1.6], [-1.6, 1.6]];
const atEnds = (y: number, make: (at: Vec, i: number) => Shape[]) => ends.flatMap(([x, z], i) => make([x, y, z], i));

export const drone: Assembly = {
  parts: [
    part('frame', 'Frame', 'body', 'loads-materials', 'Two arms and a centre plate. It must be light and stiff.', [0, 0, 0], [0, 0, 0], [{ box: [4.5, 0.12, 0.25], turn: [0, Math.PI / 4, 0] }, { box: [4.5, 0.12, 0.25], turn: [0, -Math.PI / 4, 0] }, { box: [1.4, 0.14, 1.4] }]),
    part('motors', 'Four motors', 'power', 'brushless-motor', 'Brushless motors. Changing their speeds tilts, turns and lifts the drone.', [0, 0.25, 0], [0, 1.2, 0], atEnds(0, (at) => [{ rod: [0.26, 0.34], at, up: true }])),
    part('props', 'Propellers', 'body', 'force-speed-torque', 'Push air down. Two turn each way, so the twisting cancels.', [0, 0.52, 0], [0, 2.4, 0], atEnds(0, (at, i) => [{ box: [1.7, 0.04, 0.16], at, turn: [0, i * 0.8, 0] }, { rod: [0.08, 0.14], at, up: true }])),
    part('escs', 'Speed controllers', 'control', 'interrupts-timers', 'One per motor. Each switches the three motor wires at exactly timed moments.', [0, 0.02, 0], [0, -1.2, 0], ends.map(([x, z]): Shape => ({ box: [0.5, 0.14, 0.3], at: [x * 0.6, 0.12, z * 0.6], turn: [0, x * z > 0 ? -Math.PI / 4 : Math.PI / 4, 0] }))),
    part('battery', 'Battery', 'power', 'power-batteries', 'Usually the heaviest part, so it sits at the centre.', [0, -0.35, 0], [0, -2.3, 0], [{ box: [1.6, 0.45, 0.7] }]),
    part('flight', 'Flight controller', 'compute', 'firmware', 'A small computer that reads the sensors and sets the four motor speeds hundreds of times a second.', [0, 0.2, 0], [-1.4, 1.9, 0], [{ box: [0.75, 0.14, 0.75] }]),
    part('imu', 'Motion sensor (IMU)', 'sense', 'complementary-filter', 'Gyroscope and accelerometer. Their readings are blended into the tilt angle.', [0, 0.34, 0], [0, 3.4, 0], [{ box: [0.3, 0.1, 0.3] }]),
    part('receiver', 'Radio receiver', 'sense', 'serial-buses', 'Hears the pilot’s commands and passes them on over a serial line.', [-0.65, 0.22, 0], [-2.8, 0.8, 0], [{ box: [0.35, 0.14, 0.5] }, { rod: [0.03, 0.7], at: [-0.2, 0.35, 0], up: true }]),
    part('camera', 'Camera', 'sense', 'visual-odometry', 'Watches the scene. How it shifts between frames says how the drone moved.', [0.8, -0.05, 0], [2.8, -0.2, 0], [{ box: [0.2, 0.3, 0.45] }, { rod: [0.1, 0.12], at: [0.14, 0, 0] }]),
    part('ranger', 'Height sensor', 'sense', 'range-sensors', 'Points down and measures the distance to the ground.', [0.35, -0.65, 0], [1.4, -2.2, 0], [{ box: [0.35, 0.14, 0.25] }]),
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
  view: { turn: 0.6, tilt: 0.55, size: 6, apart: 20 },
};
