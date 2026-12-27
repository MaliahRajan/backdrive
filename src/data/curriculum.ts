/** The whole course, in order. A lesson is published once src/content/lessons/<slug>.mdx exists.
 *  The first FREE_PER_MODULE lessons of every module are free. */
export const FREE_PER_MODULE = 2;

export interface Module { id: string; name: string; line: string; tint: string; optional?: boolean; lessons: [slug: string, title: string][] }

const modules: Module[] = [
  { id: 'toolkit', name: 'Toolkit', line: 'The working basics every later module assumes.', tint: '#DDE1E8', optional: true, lessons: [
    ['shell-linux', 'Shell and Linux'], ['python-numpy', 'Python with NumPy'], ['cpp-basics', 'Just enough C++'],
    ['git-basics', 'Git'], ['containers', 'Containers'], ['plotting-logs', 'Plotting and logs'] ] },
  { id: 'maths', name: 'Robot maths', line: 'Where things are, and which way they point.', tint: '#DDE5EC', lessons: [
    ['vectors', 'Vectors'], ['dot-cross', 'Dot and cross products'], ['matrices', 'Matrices'], ['rotation-2d', 'Rotation in 2D'],
    ['rotation-3d', 'Rotation in 3D'], ['quaternions', 'Quaternions'], ['transforms', 'Homogeneous transforms'],
    ['frame-trees', 'Frame trees'], ['derivatives-jacobians', 'Derivatives and Jacobians'] ] },
  { id: 'electronics', name: 'Electronics and power', line: 'Power it and wire it without smoke.', tint: '#DCE5D9', lessons: [
    ['voltage-current', 'Voltage and current'], ['power-batteries', 'Power and batteries'], ['regulators', 'Regulators'],
    ['gpio-pwm', 'GPIO and PWM'], ['serial-buses', 'I2C, SPI and UART'], ['can-rs485', 'CAN and RS-485'],
    ['kicad', 'Design a board'], ['robot-hat', 'Wire the brain'] ] },
  { id: 'motors', name: 'Motors and actuators', line: 'What turns electricity into movement.', tint: '#F1DAD2', lessons: [
    ['dc-motor', 'The DC motor'], ['brushless-motor', 'Brushless motors'], ['steppers-servos', 'Steppers and hobby servos'],
    ['gearing-torque', 'Gearing and torque'], ['backdrivability', 'Backdrivability'], ['encoders', 'Encoders'],
    ['dynamixel', 'Spin a servo'], ['choosing-motor', 'Choosing a motor'] ] },
  { id: 'control', name: 'Control', line: 'Make it go where you say, and stay there.', tint: '#E3DCEA', lessons: [
    ['feedback', 'Feedback'], ['proportional', 'Proportional control'], ['integral', 'The integral term'], ['derivative', 'The derivative term'],
    ['pid-tuning', 'Tuning a PID'], ['feedforward', 'Feedforward'], ['saturation-safety', 'Saturation and safety'],
    ['state-space', 'State space'], ['lqr', 'LQR'], ['mpc', 'Model predictive control'] ] },
  { id: 'kinematics', name: 'Kinematics', line: 'From joint angles to where the hand is, and back.', tint: '#F0E3C8', lessons: [
    ['joints-dof', 'Joints and degrees of freedom'], ['forward-kinematics', 'Forward kinematics'], ['inverse-geometry', 'Inverse kinematics by geometry'],
    ['jacobians', 'The robot Jacobian'], ['numerical-ik', 'Numerical inverse kinematics'], ['singularities', 'Singularities'],
    ['trajectories', 'Trajectories'], ['robot-model', 'Model your robot'] ] },
  { id: 'dynamics', name: 'Dynamics and balance', line: 'Why it moves, tips and falls.', tint: '#E8DCD0', lessons: [
    ['force-torque', 'Force and torque'], ['inertia', 'Inertia'], ['equations-of-motion', 'Equations of motion'], ['gravity-compensation', 'Gravity compensation'],
    ['contact-friction', 'Contact and friction'], ['centre-of-mass', 'Centre of mass'], ['inverted-pendulum', 'The inverted pendulum'], ['gaits', 'Gaits'] ] },
  { id: 'estimation', name: 'Sensing and estimation', line: 'Work out the truth from noisy sensors.', tint: '#D8E8E4', lessons: [
    ['sensor-noise', 'Noise'], ['imu', 'The IMU'], ['complementary-filter', 'The complementary filter'], ['bayes', 'Probability and Bayes'],
    ['kalman-1d', 'Kalman filter in one dimension'], ['kalman', 'The Kalman filter'], ['extended-kalman', 'The extended Kalman filter'],
    ['odometry', 'Wheel and leg odometry'], ['particle-filter', 'The particle filter'], ['sensor-fusion', 'Sensor fusion'] ] },
  { id: 'perception', name: 'Vision and perception', line: 'Turn pixels into things and distances.', tint: '#F4E2CF', lessons: [
    ['images', 'Images as numbers'], ['opencv', 'Give it eyes'], ['edges-features', 'Edges and features'], ['camera-model', 'The camera model'],
    ['calibration', 'Calibration'], ['stereo-depth', 'Stereo and depth'], ['point-clouds', 'Point clouds'],
    ['fiducial-markers', 'Fiducial markers'], ['learned-detection', 'Learned detection'] ] },
  { id: 'planning', name: 'Planning and navigation', line: 'Get from here to there without hitting things.', tint: '#DFE8D4', lessons: [
    ['configuration-space', 'Configuration space'], ['graph-search', 'Graph search'], ['a-star', 'A*'], ['sampling-planners', 'Sampling planners'],
    ['trajectory-optimisation', 'Trajectory optimisation'], ['local-avoidance', 'Local avoidance'], ['occupancy-maps', 'Occupancy maps'],
    ['localisation', 'Localisation'], ['slam', 'SLAM'], ['behaviour-trees', 'Behaviour trees'] ] },
  { id: 'manipulation', name: 'Manipulation', line: 'Pick things up and put them down.', tint: '#EAD9E0', lessons: [
    ['grippers', 'Grippers'], ['grasp-geometry', 'Grasp geometry'], ['grasp-detection', 'Grasp detection'], ['pick-place', 'Pick and place'],
    ['force-impedance', 'Force and impedance'], ['arm-motion-planning', 'Motion planning for arms'], ['failure-recovery', 'Failure and recovery'] ] },
  { id: 'software', name: 'Robot software', line: 'Programs that run on time and talk to each other.', tint: '#D9E2F2', lessons: [
    ['realtime-loops', 'Real-time loops'], ['firmware', 'Microcontroller firmware'], ['ros2-nodes', 'ROS 2 nodes'], ['ros2-topics', 'ROS 2 topics'],
    ['ros2-services-actions', 'Services and actions'], ['ros2-transforms', 'Transforms in ROS 2'], ['ros2-launch', 'Launch and parameters'],
    ['ros2-bags', 'Recording and replay'], ['testing-deployment', 'Testing and deployment'], ['voice', 'Give it a voice'] ] },
  { id: 'simulation', name: 'Simulation and reinforcement learning', line: 'Practise millions of times before touching hardware.', tint: '#E4E9C9', lessons: [
    ['mujoco', 'Simulate physics'], ['sim-contacts', 'Contacts in simulation'], ['gpu-simulation', 'GPU simulation'], ['rl-loop', 'The reinforcement learning loop'],
    ['policy-gradients', 'Policy gradients'], ['ppo', 'PPO'], ['walking', 'Teach it to walk'], ['domain-randomisation', 'Domain randomisation'],
    ['sim-to-real', 'Sim to real'], ['onnx', 'Run the brain'] ] },
  { id: 'learning', name: 'Robot learning', line: 'Teach by showing, and check what was learned.', tint: '#EFE0F0', lessons: [
    ['teleoperation', 'Demonstrations and teleoperation'], ['datasets', 'Robot datasets'], ['lerobot', 'Teach it new tricks'], ['action-chunking', 'Action chunking'],
    ['diffusion-policies', 'Diffusion policies'], ['vla', 'Vision-language-action models'], ['world-models', 'World models'],
    ['policy-evaluation', 'Evaluating a policy'], ['microduck', 'Build the whole robot'] ] },
];

/** The three fields a learner chooses between, each a shelf of modules in teaching order. */
export const fields = [
  { id: 'engineering', name: 'Robot engineering', line: 'Build the machine: its maths, power, motors and software.', modules: ['maths', 'electronics', 'motors', 'software', 'toolkit'] },
  { id: 'motion', name: 'Motion and navigation', line: 'Make it move well, know where it is and find its way.', modules: ['control', 'kinematics', 'dynamics', 'estimation', 'planning'] },
  { id: 'ai', name: 'Robot AI', line: 'Teach it to see, to handle things and to learn.', modules: ['perception', 'manipulation', 'simulation', 'learning'] },
] as const;

export type Field = (typeof fields)[number];
/** Every module in course order: field by field, as Learn shows them. Lesson numbers follow this. */
export const curriculum: Module[] = fields.flatMap((f) => f.modules.map((id) => modules.find((m) => m.id === id)!));
export const fieldOf = (moduleId: string): Field => fields.find((f) => (f.modules as readonly string[]).includes(moduleId))!;
/** "Module 03" counts within a field; optional modules are not numbered. */
export function moduleLabel(m: Module): string {
  if (m.optional) return 'Optional';
  const numbered = fieldOf(m.id).modules.map((id) => curriculum.find((c) => c.id === id)!).filter((c) => !c.optional);
  return `Module ${String(numbered.indexOf(m) + 1).padStart(2, '0')}`;
}

export const tracks = [
  { id: 'build', name: 'Build', em: 'a robot', line: 'Maths, electronics, motors, control and motion.', modules: ['maths', 'electronics', 'motors', 'control', 'kinematics', 'dynamics'], tint: '#D9B3A9' },
  { id: 'software', name: 'Robot', em: 'software', line: 'Sensing, vision, planning and the code that ties them.', modules: ['software', 'estimation', 'perception', 'planning', 'manipulation'], tint: '#C9BCD6' },
  { id: 'learning', name: 'Robot', em: 'learning', line: 'Simulation, reinforcement learning and learning by demonstration.', modules: ['simulation', 'learning'], tint: '#A9CBC6' },
] as const;

export interface Placed { slug: string; title: string; order: number; n: number; module: Module }
export const placed: Placed[] = curriculum.flatMap((m) => m.lessons.map(([slug, title], i) => ({ slug, title, n: i + 1, module: m, order: 0 })));
placed.forEach((p, i) => { p.order = i + 1; });
export const place = new Map(placed.map((p) => [p.slug, p]));
export const freeSlugs = placed.filter((p) => p.n <= FREE_PER_MODULE).map((p) => p.slug);
