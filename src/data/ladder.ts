/** Twenty steps from a blinking LED to a whole robot, one free repository each.
 *  Every repository's README and licence were opened on 31 December 2026. Nothing here was run on hardware. */
export interface Rung {
  title: string;
  /** What the reader can do after this step. */
  can: string;
  lessons: string[];
  repo: { name: string; url: string; licence: string };
  /** Somewhere on this site to try the idea with nothing installed. */
  tryIt: { href: string; label: string };
  /** What has to be bought to do the step for real. */
  need: string;
}

const gh = (name: string, licence: string) => ({ name, url: `https://github.com/${name}`, licence });
const none = 'Nothing to buy: a computer is enough.';

export const ladder: Rung[] = [
  { title: 'Blink an LED', can: 'Write a short program, send it to a board and watch a light obey it.', lessons: ['gpio-pwm'], repo: gh('arduino/arduino-ide', 'AGPL-3.0'), tryIt: { href: '/lessons/gpio-pwm', label: 'The virtual Arduino in the lesson' }, need: 'An Arduino Uno or compatible board and a USB cable.' },
  { title: 'Run a sketch with no board', can: 'Test a program on an imitation chip before any part arrives.', lessons: ['interrupts-timers'], repo: gh('wokwi/avr8js', 'MIT'), tryIt: { href: '/lessons/interrupts-timers', label: 'Timers on the virtual Arduino' }, need: none },
  { title: 'Calculate with Python', can: 'Work on a whole list of sensor readings in one line.', lessons: ['python-basics', 'python-numpy'], repo: gh('numpy/numpy', 'BSD-3-Clause'), tryIt: { href: '/lessons/python-numpy', label: 'The NumPy lesson' }, need: none },
  { title: 'Drive a motor well', can: 'Explain how a brushless motor is turned smoothly, not just switched on.', lessons: ['dc-motor', 'brushless-motor'], repo: gh('simplefoc/Arduino-FOC', 'MIT'), tryIt: { href: '/lessons/brushless-motor', label: 'The brushless motor lab' }, need: 'A board, a small brushless motor, a driver and a supply with a current limit.' },
  { title: 'Command a smart servo', can: 'Send a servo to an angle and read back where it is.', lessons: ['dynamixel'], repo: gh('ROBOTIS-GIT/DynamixelSDK', 'Apache-2.0'), tryIt: { href: '/projects/dynamixel', label: 'The servo sweep project' }, need: 'An X-series servo, its USB adapter and a supply within its rating.' },
  { title: 'Design a circuit board', can: 'Draw a small sensor board and produce the files a factory needs.', lessons: ['kicad'], repo: { name: 'KiCad (on GitLab)', url: 'https://gitlab.com/kicad/code/kicad', licence: 'GPL-3.0, with parts under other licences' }, tryIt: { href: '/lessons/kicad', label: 'The routing puzzle' }, need: none },
  { title: 'Read a real robot board', can: 'Trace how power and data reach each part of a working robot.', lessons: ['robot-hat'], repo: gh('pollen-robotics/elec_RPI_Robot_HAT', 'Apache-2.0'), tryIt: { href: '/projects/robot-hat', label: 'The board reading project' }, need: none },
  { title: 'Write a ROS 2 program', can: 'Split a robot program into parts that send each other messages.', lessons: ['ros2-nodes', 'ros2-topics'], repo: gh('ros2/examples', 'Apache-2.0'), tryIt: { href: '/lessons/ros2-topics', label: 'The topics lab' }, need: none },
  { title: 'Control a joint', can: 'Choose gains that move a joint to an angle without wild swinging.', lessons: ['proportional', 'pid-tuning'], repo: gh('python-control/python-control', 'BSD-3-Clause'), tryIt: { href: '/lessons/pid-tuning', label: 'The tuning bench' }, need: 'A board, a gear motor with an encoder, a motor driver and batteries.' },
  { title: 'Place an arm’s hand', can: 'Work out joint angles for a point you want the hand to reach.', lessons: ['forward-kinematics', 'inverse-geometry'], repo: gh('petercorke/robotics-toolbox-python', 'MIT'), tryIt: { href: '/lab/arm', label: 'The arm experiment' }, need: none },
  { title: 'Simulate physics', can: 'Build a small moving model and check that its numbers can be trusted.', lessons: ['mujoco'], repo: gh('google-deepmind/mujoco', 'Apache-2.0'), tryIt: { href: '/projects/mujoco', label: 'The pendulum project' }, need: none },
  { title: 'Trust noisy sensors less', can: 'Combine a guess and a shaky reading into a better estimate.', lessons: ['bayes', 'kalman'], repo: gh('rlabbe/Kalman-and-Bayesian-Filters-in-Python', 'CC BY 4.0 text, MIT code'), tryIt: { href: '/lessons/kalman', label: 'The Kalman filter lab' }, need: none },
  { title: 'See with a camera', can: 'Find a coloured object in a picture and say which way it is.', lessons: ['images', 'opencv'], repo: gh('opencv/opencv', 'Apache-2.0'), tryIt: { href: '/lessons/opencv', label: 'The threshold lab' }, need: 'A webcam, which you may already own.' },
  { title: 'Map a room', can: 'Explain how a robot draws a map while working out where it is on it.', lessons: ['occupancy-maps', 'slam'], repo: gh('SteveMacenski/slam_toolbox', 'LGPL-2.1'), tryIt: { href: '/lessons/slam', label: 'The mapping lab' }, need: 'For real use, a mobile robot with a lidar.' },
  { title: 'Drive to a goal', can: 'Say how a robot plans a route and steps round what is in the way.', lessons: ['a-star', 'nav2'], repo: gh('ros-navigation/navigation2', 'Apache-2.0, BSD-3-Clause and LGPL-2.1, by part'), tryIt: { href: '/lab/rover', label: 'The rover experiment' }, need: 'For real use, a mobile robot with a range sensor.' },
  { title: 'Move an arm around things', can: 'Plan an arm movement that does not hit the table or itself.', lessons: ['arm-motion-planning'], repo: gh('moveit/moveit2', 'BSD-3-Clause'), tryIt: { href: '/lessons/arm-motion-planning', label: 'The arm planning lab' }, need: 'For real use, a robot arm.' },
  { title: 'Describe your own robot', can: 'Write down a robot’s links and joints so that a simulator can load it.', lessons: ['robot-model'], repo: gh('pollen-robotics/microduck_rl', 'Apache-2.0 code; 3D meshes CC BY-NC-SA 4.0'), tryIt: { href: '/projects/robot-model', label: 'The robot model project' }, need: none },
  { title: 'Learn to walk by trial', can: 'Read a reward and guess what behaviour it will produce.', lessons: ['rl-loop', 'walking'], repo: gh('google-deepmind/mujoco_playground', 'Apache-2.0'), tryIt: { href: '/lessons/walking', label: 'The reward lab' }, need: 'A free start on small tasks; walking needs an NVIDIA GPU or a paid cloud job.' },
  { title: 'Learn from demonstrations', can: 'Show an arm a task, train on the recordings and count how often it succeeds.', lessons: ['teleoperation', 'lerobot'], repo: gh('huggingface/lerobot', 'Apache-2.0'), tryIt: { href: '/projects/lerobot', label: 'The record and train project' }, need: 'A leader and follower arm pair, a camera and a GPU.' },
  { title: 'Run a whole robot', can: 'Follow one command from a gamepad to the motors of a real robot’s software.', lessons: ['system-integration', 'microduck'], repo: gh('pollen-robotics/microduck', 'Apache-2.0'), tryIt: { href: '/lab/duck', label: 'The duck simulator' }, need: 'Nothing for the simulation.' },
];
