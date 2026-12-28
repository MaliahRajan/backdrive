/** The whole course, in order: field, module, topic, lesson.
 *  A lesson is published once src/content/lessons/<slug>.mdx exists.
 *  The first FREE_PER_MODULE lessons of every module are free.
 *  tests/unit/curriculum.test.ts checks that no lesson needs one that comes later. */
export const FREE_PER_MODULE = 2;

/** [slug, title, the one idea it teaches, slugs to learn first (space separated)] */
export type Lesson = [slug: string, title: string, idea: string, needs?: string];
export interface Module {
  id: string; name: string; line: string; outcome: string; tint: string;
  topics: [name: string, lessons: Lesson[]][];
  /** Every lesson of every topic, in order. */
  lessons: Lesson[];
}

const modules: Omit<Module, 'lessons'>[] = [
  { id: 'basics', name: 'Robot basics', tint: '#F3E7C9', line: 'What a robot is and how its parts work together.',
    outcome: 'You can name the parts of a robot, say how they talk to each other and hunt down a simple fault.', topics: [
    ['Meet the robot', [
      ['what-is-a-robot', 'What a robot is', 'A robot senses, decides and moves, and then does it again.'],
      ['sense-think-act', 'Sense, think, act', 'Every robot program is a loop, and how often it runs matters.', 'what-is-a-robot'],
      ['force-speed-torque', 'Speed, force and torque in plain words', 'A motor’s turning push has to beat the weight times its distance from the joint.', 'what-is-a-robot'],
    ]],
    ['First steps', [
      ['first-simulation', 'Make a simulated robot move', 'A simulator is a loop that adds up small steps of motion.', 'sense-think-act force-speed-torque'],
      ['fault-finding', 'How to find a fault', 'Halve the problem with each test instead of guessing.', 'sense-think-act'],
    ]],
  ] },
  { id: 'toolkit', name: 'Programming', tint: '#DDE1E8', line: 'Python first, then the tools and C++ that robot work leans on.',
    outcome: 'You can write, plot, save and run the programs that later modules ask for.', topics: [
    ['Python', [
      ['python-basics', 'Python from zero', 'A program is a list of steps with names for the values it keeps.', 'sense-think-act'],
      ['python-functions', 'Functions and data in Python', 'Name a piece of work once, and group the values that travel together.', 'python-basics'],
      ['python-numpy', 'Python with NumPy', 'One line can act on a whole array of numbers at once.', 'python-functions'],
      ['plotting-logs', 'Plotting and logs', 'A robot fault you cannot see in numbers is often plain in a graph.', 'python-numpy'],
      ['state-machines', 'State machines', 'Say which mode the robot is in, and what is allowed to change it.', 'python-functions'],
    ]],
    ['Tools', [
      ['shell-linux', 'Shell and Linux', 'Robot computers are driven by typed commands.'],
      ['git-basics', 'Git', 'Save every working version so that you can always go back.', 'shell-linux'],
    ]],
    ['C++ and shipping', [
      ['cpp-basics', 'C++ basics', 'You declare what each value is, and a compiler checks it before anything runs.', 'python-functions shell-linux'],
      ['cpp-robots', 'C++ for robot code', 'Code that must be on time avoids surprises such as new memory in the loop.', 'cpp-basics'],
      ['containers', 'Containers', 'Package the program with everything it needs, so it runs the same elsewhere.', 'shell-linux python-functions'],
    ]],
  ] },
  { id: 'maths', name: 'Robot maths', tint: '#DDE5EC', line: 'Where things are, which way they point and how they change.',
    outcome: 'You can place any part of a robot in space and work out how fast it moves.', topics: [
    ['Directions', [
      ['trigonometry', 'Trigonometry for robots', 'Sine and cosine turn an angle into how far across and how far up.', 'python-functions'],
      ['vectors', 'Vectors', 'An arrow with a length and a direction, written as numbers.', 'trigonometry python-numpy'],
      ['dot-cross', 'Dot and cross products', 'One measures how much two arrows agree, the other gives the axis they turn about.', 'vectors force-speed-torque'],
    ]],
    ['Rotating and placing', [
      ['matrices', 'Matrices', 'A grid of numbers that moves every point the same way.', 'vectors dot-cross'],
      ['rotation-2d', 'Rotation in 2D', 'Four numbers built from one angle turn any point about the origin.', 'vectors trigonometry'],
      ['rotation-3d', 'Rotation in 3D', 'In three dimensions the order you turn in changes where you end up.', 'matrices rotation-2d dot-cross'],
      ['quaternions', 'Quaternions', 'Four numbers that hold a 3D orientation without getting stuck.', 'rotation-3d'],
      ['transforms', 'Homogeneous transforms', 'One matrix that both turns and shifts, so moves can be chained.', 'rotation-3d'],
      ['frame-trees', 'Frame trees', 'Name each part’s point of view and multiply along the chain between them.', 'transforms'],
    ]],
    ['Change and fitting', [
      ['rates-sums', 'Rates and sums: the calculus you need', 'A rate is change per second, and a sum of small changes gives the total back.', 'python-functions'],
      ['derivatives-jacobians', 'Derivatives and Jacobians', 'A table of how much each output moves when each input moves a little.', 'rates-sums matrices'],
      ['least-squares', 'Least squares and optimisation', 'Find the numbers that make the total squared miss as small as possible.', 'derivatives-jacobians'],
    ]],
  ] },
  { id: 'electronics', name: 'Electronics and power', tint: '#DCE5D9', line: 'Power it and wire it without smoke.',
    outcome: 'You can power a robot safely and connect its computer to its parts.', topics: [
    ['Power', [
      ['voltage-current', 'Voltage and current', 'Voltage pushes, current flows, and resistance sets how much.'],
      ['power-batteries', 'Power and batteries', 'Watts are volts times amps, and a battery holds only so many watt hours.', 'voltage-current'],
      ['regulators', 'Regulators', 'Turn a battery’s changing voltage into the steady one a part expects.', 'power-batteries'],
      ['power-safety', 'Fuses, switches and emergency stops', 'Decide how the power gets cut before you ever switch it on.', 'power-batteries'],
    ]],
    ['Computers and signals', [
      ['robot-computers', 'Choosing a robot computer', 'A microcontroller keeps time, a small computer thinks big.', 'voltage-current'],
      ['gpio-pwm', 'GPIO and PWM', 'A pin is on or off, and switching fast makes something in between.', 'robot-computers'],
      ['analogue-signals', 'Analogue signals and sampling', 'Read a smooth voltage often enough, or it will tell you the wrong story.', 'gpio-pwm'],
      ['serial-buses', 'I2C, SPI and UART', 'Three ways for chips to pass bytes over a few wires.', 'gpio-pwm'],
      ['can-rs485', 'CAN and RS-485', 'Send each signal as the gap between two wires, and noise cancels out.', 'serial-buses'],
    ]],
    ['Boards', [
      ['kicad', 'Board design with KiCad', 'Draw the circuit, lay out the copper and let the rules check it.', 'voltage-current'],
      ['robot-hat', 'Wiring the robot computer', 'Every part needs the right voltage, a shared ground and its own pins.', 'serial-buses regulators'],
    ]],
  ] },
  { id: 'motors', name: 'Motors and actuators', tint: '#F1DAD2', line: 'What turns electricity into movement.',
    outcome: 'You can choose a motor and gearbox for a joint and say why.', topics: [
    ['Motors', [
      ['dc-motor', 'The DC motor', 'Current makes torque, and speed makes a voltage that pushes back.', 'voltage-current force-speed-torque'],
      ['brushless-motor', 'Brushless motors', 'Electronics switch the coils in step with the magnet.', 'dc-motor'],
      ['steppers-servos', 'Steppers and hobby servos', 'One counts steps blind, the other holds the angle you ask for.', 'dc-motor'],
    ]],
    ['Drive and sense', [
      ['gearing-torque', 'Gearing and torque', 'A gearbox trades speed for torque.', 'dc-motor'],
      ['backdrivability', 'Backdrivability', 'How easily the world can push a joint back decides how safely it touches things.', 'gearing-torque'],
      ['encoders', 'Encoders', 'Count pulses to know the angle and the speed.', 'dc-motor'],
      ['dynamixel', 'Smart servos', 'A motor, gearbox, sensor and computer that you talk to over one wire.', 'gearing-torque encoders'],
    ]],
    ['Choosing', [
      ['choosing-motor', 'Choosing a motor', 'Start from the joint’s worst moment and work back to the motor.', 'gearing-torque encoders'],
      ['other-actuators', 'Pneumatic, hydraulic and series elastic actuators', 'Air, oil and springs do what a geared motor does badly.', 'backdrivability'],
    ]],
  ] },
  { id: 'build', name: 'Mechanisms and building', tint: '#E6E0D4', line: 'Design it, print it, wire it and bolt it together.',
    outcome: 'You can design a simple joint and build it without it snapping or shorting.', topics: [
    ['Design', [
      ['linkages', 'Linkages and mechanisms', 'Bars and pivots turn one motion into another.', 'force-speed-torque trigonometry'],
      ['loads-materials', 'Loads, stiffness and materials', 'A part that is strong enough can still bend too much.', 'force-speed-torque'],
      ['cad', 'Designing parts in CAD', 'Draw with dimensions you can change, and leave room for parts to fit.'],
      ['printing-3d', '3D printing', 'Printed parts are weakest between their layers.', 'cad loads-materials'],
    ]],
    ['Bench work', [
      ['bench-tools', 'Bench tools and the multimeter', 'Measure before you power, and limit the current when you do.', 'voltage-current power-safety'],
      ['soldering', 'Soldering', 'Heat the joint, not the solder.', 'bench-tools'],
      ['wiring-connectors', 'Wire, connectors and crimping', 'Thin wire loses voltage and gets hot.', 'bench-tools'],
      ['wiring-harness', 'Wiring a whole robot', 'Plan the routes so that moving joints do not break wires.', 'wiring-connectors soldering'],
    ]],
    ['Assembly', [
      ['mechanical-assembly', 'Fasteners, bearings and assembly', 'Screws hold, bearings carry, and the order you fit them matters.', 'cad'],
      ['first-build', 'Build a two-joint arm', 'Bring up one thing at a time and test before adding the next.', 'mechanical-assembly printing-3d wiring-harness dynamixel'],
    ]],
  ] },
  { id: 'software', name: 'Robot software', tint: '#D9E2F2', line: 'Programs that run on time and talk to each other.',
    outcome: 'You can split a robot’s software into parts that run on time and share data.', topics: [
    ['On the microcontroller', [
      ['realtime-loops', 'Real-time loops', 'Late is as bad as wrong.', 'sense-think-act python-functions'],
      ['firmware', 'Microcontroller firmware', 'Your program is the only one running, and it never ends.', 'gpio-pwm cpp-basics cpp-robots'],
      ['interrupts-timers', 'Interrupts and timers', 'Let hardware call your code the moment something happens.', 'firmware'],
    ]],
    ['ROS 2', [
      ['ros2-nodes', 'ROS 2 nodes', 'One program per job, joined by named messages.', 'python-functions'],
      ['ros2-topics', 'ROS 2 topics', 'Publishers shout, subscribers listen, and neither knows the other.', 'ros2-nodes'],
      ['ros2-services-actions', 'Services and actions', 'Ask and get one answer, or start a long job and hear how it goes.', 'ros2-topics'],
      ['ros2-transforms', 'Transforms in ROS 2', 'Ask where any frame is, as seen from any other, at any time.', 'ros2-topics frame-trees'],
      ['ros2-launch', 'Launch and parameters', 'Start many nodes with one command and tune them without editing code.', 'ros2-topics shell-linux'],
      ['ros2-bags', 'Recording and replay', 'Record what the robot saw and replay it as often as you like.', 'ros2-topics'],
    ]],
    ['Shipping', [
      ['testing-deployment', 'Testing and deployment', 'Test off the robot first, and have a way back before you update.', 'ros2-launch git-basics containers'],
    ]],
  ] },
  { id: 'control', name: 'Control', tint: '#E3DCEA', line: 'Make it go where you say, and stay there.',
    outcome: 'You can make a joint reach a target, hold it under load and fail safely.', topics: [
    ['Feedback and PID', [
      ['feedback', 'Feedback control', 'Measure, compare, correct.', 'sense-think-act'],
      ['proportional', 'Proportional control', 'Push in proportion to how wrong you are.', 'feedback force-speed-torque'],
      ['integral', 'The integral term', 'Keep adding until the last bit of error is gone.', 'proportional'],
      ['derivative', 'The derivative term', 'Brake according to how fast you are closing in.', 'proportional'],
      ['pid-tuning', 'Tuning a PID', 'Raise one gain at a time and measure what it did.', 'integral derivative'],
      ['feedforward', 'Feedforward', 'Push what you already know you will need, and let feedback mop up.', 'pid-tuning trigonometry'],
      ['saturation-safety', 'Saturation and safety', 'Limit everything, and stop when messages stop.', 'proportional integral derivative'],
    ]],
    ['Model-based control', [
      ['state-space', 'State space', 'Write the whole system as one update of a few numbers.', 'pid-tuning matrices'],
      ['lqr', 'LQR', 'Say what error and effort cost, and let the maths pick the gains.', 'state-space'],
      ['mpc', 'Model predictive control', 'Plan a few steps ahead, take the first, then plan again.', 'lqr'],
      ['stability', 'Stability and Lyapunov', 'If some measure of energy only ever falls, the system settles.', 'state-space derivatives-jacobians'],
    ]],
  ] },
  { id: 'kinematics', name: 'Kinematics', tint: '#F0E3C8', line: 'From joint angles to where the hand is, and back.',
    outcome: 'You can move a hand to a point, drive a wheeled base and describe a robot to ROS 2.', topics: [
    ['Arms', [
      ['joints-dof', 'Joints and degrees of freedom', 'Count the independent ways the robot can move.', 'what-is-a-robot linkages derivatives-jacobians'],
      ['forward-kinematics', 'Forward kinematics', 'Joint angles in, hand position out.', 'trigonometry vectors'],
      ['dh-parameters', 'Denavit-Hartenberg parameters', 'Four numbers per joint describe a whole arm.', 'forward-kinematics transforms'],
      ['inverse-geometry', 'Inverse kinematics by geometry', 'Triangles give the angles that reach a point, often two sets of them.', 'forward-kinematics'],
      ['jacobians', 'The robot Jacobian', 'It links joint speeds to hand speed.', 'forward-kinematics derivatives-jacobians'],
      ['numerical-ik', 'Numerical inverse kinematics', 'Guess, measure the miss and step towards the target.', 'jacobians least-squares'],
      ['singularities', 'Singularities', 'In some poses the hand cannot move in some direction, however fast the joints go.', 'jacobians numerical-ik'],
      ['parallel-robots', 'Parallel and closed-chain robots', 'Several arms holding one platform trade reach for stiffness.', 'numerical-ik linkages singularities joints-dof'],
    ]],
    ['Moving', [
      ['wheeled-robots', 'Wheeled robots', 'Two wheel speeds decide where a robot goes.', 'trigonometry force-speed-torque first-simulation transforms'],
      ['trajectories', 'Trajectories', 'Say where to be at every moment, with no sudden jumps.', 'inverse-geometry rates-sums'],
    ]],
    ['Into ROS 2', [
      ['robot-model', 'Robot description files', 'One file lists the links, joints, shapes and masses.', 'forward-kinematics python-functions frame-trees ros2-transforms ros2-launch proportional'],
      ['gazebo', 'Simulating in Gazebo', 'Give ROS 2 a world to drive in before you risk hardware.', 'robot-model ros2-topics ros2-launch shell-linux'],
      ['ros2-control', 'Controllers in ROS 2', 'One standard plug between controllers and hardware.', 'gazebo ros2-launch pid-tuning robot-model ros2-services-actions'],
    ]],
  ] },
  { id: 'dynamics', name: 'Dynamics and balance', tint: '#E8DCD0', line: 'Why it moves, tips and falls.',
    outcome: 'You can predict the torque a motion needs and say why a robot stays up.', topics: [
    ['Dynamics', [
      ['force-torque', 'Force and torque', 'Add up the pushes and twists to know what will happen.', 'force-speed-torque vectors dot-cross'],
      ['inertia', 'Inertia', 'Mass far from the axis is much harder to spin.', 'force-torque'],
      ['equations-of-motion', 'Equations of motion', 'One equation links torque to acceleration for the whole arm.', 'inertia jacobians feedforward'],
      ['gravity-compensation', 'Gravity compensation', 'Cancel the weight, and the arm feels light.', 'equations-of-motion feedforward'],
      ['system-identification', 'System identification', 'Shake the robot gently and fit the model to what it did.', 'equations-of-motion least-squares'],
      ['contact-friction', 'Contact and friction', 'A foot only grips while the sideways push stays inside the friction limit.', 'force-torque trigonometry'],
    ]],
    ['Balance and walking', [
      ['centre-of-mass', 'Centre of mass', 'Stand still with it over your feet.', 'force-torque dot-cross'],
      ['inverted-pendulum', 'The inverted pendulum', 'Balancing is moving the support under the falling mass.', 'centre-of-mass lqr'],
      ['gaits', 'Gaits', 'Walking is a timed pattern of which feet are down.', 'inverted-pendulum'],
      ['whole-body-control', 'Whole-body control', 'Share the work among all the joints, most important task first.', 'gaits numerical-ik mpc'],
    ]],
  ] },
  { id: 'estimation', name: 'Sensing and estimation', tint: '#D8E8E4', line: 'Work out the truth from noisy sensors.',
    outcome: 'You can combine imperfect sensors into a good guess of where the robot is.', topics: [
    ['Sensors', [
      ['sensor-noise', 'Noise', 'No reading is exact, so measure how much it wanders.', 'python-basics python-functions'],
      ['imu', 'The IMU', 'One sensor feels gravity, the other turning, and each lies differently.', 'sensor-noise vectors rates-sums'],
      ['range-sensors', 'Distance sensors and lidar', 'Time an echo to measure how far away something is.', 'sensor-noise trigonometry'],
      ['force-touch', 'Force and touch sensing', 'Feel contact through strain, pressure or motor current.', 'sensor-noise force-speed-torque'],
      ['odometry', 'Wheel and leg odometry', 'Add up your own steps, and drift a little with each one.', 'wheeled-robots encoders forward-kinematics sensor-noise'],
    ]],
    ['Filters', [
      ['complementary-filter', 'The complementary filter', 'Trust one sensor for quick changes and the other for the long run.', 'imu rates-sums derivative'],
      ['bayes', 'Probability and Bayes', 'Update what you believe by how well each belief explains the reading.', 'sensor-noise'],
      ['kalman-1d', 'Kalman filter in one dimension', 'Weight the prediction and the reading by how much you trust each.', 'bayes complementary-filter'],
      ['kalman', 'The Kalman filter', 'The same idea for many numbers at once.', 'kalman-1d state-space'],
      ['extended-kalman', 'The extended Kalman filter', 'Flatten a curved model at the current guess and filter that.', 'kalman derivatives-jacobians'],
      ['particle-filter', 'The particle filter', 'Hold many guesses and keep the ones that match the sensors.', 'bayes odometry'],
    ]],
    ['Putting together', [
      ['sensor-fusion', 'Sensor fusion', 'Each sensor covers what another misses.', 'extended-kalman odometry ros2-topics imu complementary-filter kalman-1d ros2-launch ros2-transforms'],
    ]],
  ] },
  { id: 'planning', name: 'Planning and navigation', tint: '#DFE8D4', line: 'Get from here to there without hitting things.',
    outcome: 'You can map a room, find your place in it and drive a safe route.', topics: [
    ['Planning', [
      ['configuration-space', 'Configuration space', 'Turn the robot into a single point by growing the obstacles.', 'joints-dof forward-kinematics python-functions'],
      ['collision-checking', 'Collision checking', 'Wrap shapes in simple ones and test those first.', 'configuration-space vectors'],
      ['graph-search', 'Graph search', 'Spread outwards from the start until you touch the goal.', 'python-functions configuration-space'],
      ['a-star', 'A*', 'Look first where a hint says the goal is.', 'graph-search'],
      ['sampling-planners', 'Sampling planners', 'Throw random points and join the ones that can see each other.', 'collision-checking graph-search'],
      ['trajectory-optimisation', 'Trajectory optimisation', 'Improve a whole path until it is short, smooth and clear.', 'trajectories least-squares collision-checking'],
      ['path-following', 'Path following', 'Steer for a point a little way ahead.', 'wheeled-robots feedback'],
      ['local-avoidance', 'Local avoidance', 'Try short moves and keep the best one that hits nothing.', 'path-following range-sensors'],
    ]],
    ['Maps and navigation', [
      ['occupancy-maps', 'Occupancy maps', 'A grid where each cell holds the chance that something is there.', 'bayes range-sensors'],
      ['localisation', 'Localisation', 'Find yourself in a map you already have.', 'particle-filter occupancy-maps'],
      ['slam', 'SLAM', 'Build the map and find yourself in it at the same time.', 'localisation least-squares python-numpy'],
      ['behaviour-trees', 'Behaviour trees', 'Compose a robot’s decisions from small blocks that succeed or fail.', 'state-machines ros2-nodes ros2-services-actions'],
      ['nav2', 'Navigation with Nav2', 'The ROS 2 stack that joins mapping, planning and driving.', 'slam a-star local-avoidance behaviour-trees sensor-fusion gazebo ros2-launch'],
    ]],
  ] },
  { id: 'perception', name: 'Vision and perception', tint: '#F4E2CF', line: 'Turn pixels into things and distances.',
    outcome: 'You can find an object in a camera image and say where it is in the room.', topics: [
    ['Images', [
      ['images', 'Images as numbers', 'A picture is a grid of brightness values.', 'python-numpy'],
      ['opencv', 'Filtering and colour', 'Blur away noise, then pick out a colour.', 'images'],
      ['edges-features', 'Edges and features', 'Corners can be found again in the next picture.', 'opencv matrices'],
    ]],
    ['Seeing in 3D', [
      ['camera-model', 'The camera model', 'Divide by depth, and the 3D world lands on a flat image.', 'images transforms'],
      ['calibration', 'Calibration', 'Photograph a known pattern to learn what your lens does.', 'camera-model least-squares'],
      ['stereo-depth', 'Stereo and depth', 'Two views shift near things more than far ones.', 'camera-model edges-features'],
      ['point-clouds', 'Point clouds', 'A scene as thousands of 3D points that can be lined up.', 'stereo-depth frame-trees least-squares dot-cross'],
      ['fiducial-markers', 'Fiducial markers', 'A printed square lets the camera work out where it is.', 'camera-model calibration edges-features frame-trees rotation-3d'],
      ['visual-odometry', 'Visual odometry', 'Work out how the camera moved from how the scene moved.', 'camera-model edges-features stereo-depth point-clouds odometry'],
    ]],
    ['Learned vision', [
      ['neural-networks', 'Neural networks', 'Layers of weighted sums with a bend between them.', 'python-numpy matrices least-squares'],
      ['training-networks', 'Training a network in PyTorch', 'Nudge every weight downhill on the error.', 'neural-networks derivatives-jacobians least-squares'],
      ['learned-detection', 'Learned detection', 'A network draws boxes around what it was taught.', 'training-networks images'],
      ['object-pose', 'Object pose', 'Find not just where an object is but which way it faces.', 'learned-detection point-clouds fiducial-markers frame-trees'],
      ['transformers', 'Attention and transformers', 'Let each piece of the input choose which other pieces to listen to.', 'training-networks'],
    ]],
  ] },
  { id: 'manipulation', name: 'Manipulation', tint: '#EAD9E0', line: 'Pick things up and put them down.',
    outcome: 'You can plan a grasp, move an arm to it without collisions and recover when it fails.', topics: [
    ['Grasping', [
      ['grippers', 'Grippers', 'Fingers, suction or soft pads, chosen by what you must hold.', 'force-speed-torque contact-friction'],
      ['grasp-geometry', 'Grasp geometry', 'A grasp holds when friction can resist a push from any side.', 'grippers contact-friction'],
      ['grasp-detection', 'Grasp detection', 'Propose many grasps from what the camera sees and score them.', 'grasp-geometry point-clouds learned-detection'],
      ['pick-place', 'Pick and place', 'Approach, grasp, lift, carry, set down, and check each step.', 'grippers inverse-geometry state-machines python-numpy'],
    ]],
    ['Arms at work', [
      ['force-impedance', 'Force and impedance', 'Choose how stiff the arm feels instead of exactly where it is.', 'gravity-compensation force-touch jacobians derivative'],
      ['arm-motion-planning', 'Motion planning for arms', 'Find a path for every joint at once.', 'sampling-planners inverse-geometry pick-place configuration-space collision-checking trajectory-optimisation robot-model cpp-basics ros2-services-actions'],
      ['failure-recovery', 'Failure and recovery', 'Notice it went wrong and know what to try next.', 'pick-place behaviour-trees'],
      ['mobile-manipulation', 'Mobile manipulation', 'Move the base so that the arm can reach.', 'arm-motion-planning nav2 pick-place'],
    ]],
  ] },
  { id: 'simulation', name: 'Simulation and reinforcement learning', tint: '#E4E9C9', line: 'Practise millions of times before touching hardware.',
    outcome: 'You can train a behaviour in simulation and move it onto a real robot.', topics: [
    ['Simulation', [
      ['mujoco', 'Simulation and timesteps', 'Too large a step and the simulated world blows up.', 'first-simulation python-basics'],
      ['sim-contacts', 'Contacts in simulation', 'Touching is the hardest thing to simulate.', 'mujoco contact-friction'],
      ['gpu-simulation', 'GPU simulation', 'Run thousands of copies of the world side by side.', 'sim-contacts python-numpy'],
    ]],
    ['Reinforcement learning', [
      ['rl-loop', 'The reinforcement learning loop', 'Try, get a score, and try to score more.', 'mujoco sense-think-act'],
      ['value-functions', 'Value functions and Q-learning', 'Learn how good each situation is, then head for the good ones.', 'rl-loop bayes'],
      ['policy-gradients', 'Policy gradients', 'Make actions that scored well a little more likely.', 'value-functions training-networks'],
      ['ppo', 'PPO', 'Improve the policy in steps small enough to trust.', 'policy-gradients'],
      ['walking', 'Reward design', 'You get what you reward, not what you meant.', 'rl-loop'],
      ['motion-imitation', 'Motion imitation', 'Reward the robot for matching a recorded movement.', 'ppo walking forward-kinematics inverse-geometry gaits steppers-servos centre-of-mass'],
    ]],
    ['To the real robot', [
      ['domain-randomisation', 'Domain randomisation', 'Train on many slightly wrong worlds so the real one looks familiar.', 'ppo rl-loop mujoco system-identification gpu-simulation'],
      ['sim-to-real', 'Sim to real', 'Find where the simulator lies, and close that gap.', 'domain-randomisation system-identification'],
      ['onnx', 'Running a policy on board', 'Export the network and run it inside the control loop.', 'neural-networks realtime-loops least-squares python-numpy domain-randomisation'],
    ]],
  ] },
  { id: 'learning', name: 'Robot learning', tint: '#EFE0F0', line: 'Teach by showing, and check what was learned.',
    outcome: 'You can collect demonstrations, train a policy on them and measure honestly how good it is.', topics: [
    ['Data', [
      ['teleoperation', 'Demonstrations and teleoperation', 'Drive the robot yourself, and those runs become the lesson.', 'dynamixel forward-kinematics'],
      ['datasets', 'Robot datasets', 'Cameras, joints and actions, lined up in time.', 'teleoperation python-numpy training-networks'],
    ]],
    ['Policies', [
      ['lerobot', 'Behaviour cloning', 'Learn to copy what the demonstrator did in each situation.', 'datasets training-networks'],
      ['action-chunking', 'Action chunking', 'Predict a short burst of moves instead of one.', 'lerobot transformers'],
      ['diffusion-policies', 'Diffusion policies', 'Start from random actions and clean them up step by step.', 'action-chunking mpc'],
      ['vla', 'Vision-language-action models', 'One large model takes pictures and words and gives actions.', 'action-chunking transformers diffusion-policies'],
      ['world-models', 'World models', 'Learn what happens next, then practise inside that.', 'transformers rl-loop lerobot mpc mujoco'],
    ]],
    ['Checking', [
      ['policy-evaluation', 'Evaluating a policy', 'A few good videos are not a success rate.', 'lerobot bayes'],
    ]],
  ] },
  { id: 'whole', name: 'Whole robots', tint: '#F3E6C4', line: 'Put it all together, safely.',
    outcome: 'You can plan, build, check and run a robot that does a job near people.', topics: [
    ['Safety and people', [
      ['working-with-people', 'Working next to people', 'People behave in ways your plan did not include.', 'saturation-safety power-safety'],
      ['risk-standards', 'Risk assessment and standards', 'List what can hurt, how badly and how likely, then fix the worst first.', 'working-with-people'],
    ]],
    ['Whole systems', [
      ['system-integration', 'Putting a system together', 'Parts that work alone still fail at the joins.', 'ros2-launch fault-finding saturation-safety frame-trees ros2-bags mobile-manipulation'],
      ['capstone', 'Capstone: a robot that does a job', 'Drive to an object, pick it up and bring it back, in simulation.', 'nav2 pick-place learned-detection system-integration state-machines behaviour-trees odometry fiducial-markers failure-recovery'],
      ['microduck', 'A whole robot', 'A small walking robot, from motors to trained policy.', 'walking onnx dynamixel system-integration'],
    ]],
  ] },
];

/** The fields a learner sees, each a shelf of modules in teaching order. */
export const fields = [
  { id: 'foundations', name: 'Robot foundations', line: 'Start here: what a robot is, how to program one and the maths it uses.', modules: ['basics', 'toolkit', 'maths'] },
  { id: 'engineering', name: 'Robot engineering', line: 'Build the machine: electronics, motors, parts and software.', modules: ['electronics', 'motors', 'build', 'software'] },
  { id: 'motion', name: 'Motion and navigation', line: 'Make it move well, know where it is and find its way.', modules: ['control', 'kinematics', 'dynamics', 'estimation', 'planning'] },
  { id: 'ai', name: 'Robot AI', line: 'Teach it to see, to handle things and to learn.', modules: ['perception', 'manipulation', 'simulation', 'learning'] },
  { id: 'systems', name: 'Whole robots', line: 'Put the parts together and work safely around people.', modules: ['whole'] },
] as const;

export type Field = (typeof fields)[number];
/** Every module in course order: field by field, as Learn shows them. Lesson numbers follow this. */
export const curriculum: Module[] = fields.flatMap((f) => f.modules.map((id) => {
  const m = modules.find((x) => x.id === id)!;
  return { ...m, lessons: m.topics.flatMap(([, list]) => list) };
}));
export const fieldOf = (moduleId: string): Field => fields.find((f) => (f.modules as readonly string[]).includes(moduleId))!;
/** "Module 03" counts through the whole course. */
export const moduleLabel = (m: Module): string => `Module ${String(curriculum.findIndex((x) => x.id === m.id) + 1).padStart(2, '0')}`;

export const LEVELS = ['Beginner', 'Expert', 'Pro'] as const;
export type Level = (typeof LEVELS)[number];

/** Starting from zero. A Beginner lesson only ever needs other Beginner lessons. */
export const BEGINNER: ReadonlySet<string> = new Set([
  'what-is-a-robot', 'sense-think-act', 'force-speed-torque', 'first-simulation', 'fault-finding',
  'python-basics', 'python-functions', 'python-numpy', 'trigonometry', 'vectors', 'rotation-2d',
  'voltage-current', 'power-batteries', 'power-safety', 'bench-tools', 'soldering',
  'dc-motor', 'gearing-torque', 'encoders', 'dynamixel', 'feedback', 'proportional', 'integral', 'derivative',
  'saturation-safety', 'forward-kinematics', 'inverse-geometry', 'ros2-nodes', 'ros2-topics', 'images', 'opencv', 'mujoco',
]);
/** For experienced learners going deeper. A lesson in neither list is Expert. See docs/review/relevance.md. */
export const PRO: ReadonlySet<string> = new Set([
  'can-rs485', 'backdrivability', 'state-space', 'lqr', 'mpc', 'stability', 'numerical-ik', 'singularities', 'parallel-robots',
  'equations-of-motion', 'inverted-pendulum', 'gaits', 'whole-body-control', 'extended-kalman', 'particle-filter',
  'trajectory-optimisation', 'grasp-geometry', 'force-impedance', 'gpu-simulation', 'policy-gradients', 'ppo', 'motion-imitation',
  'domain-randomisation', 'action-chunking', 'diffusion-policies', 'vla', 'world-models',
]);
export const levelOf = (slug: string): Level => (BEGINNER.has(slug) ? 'Beginner' : PRO.has(slug) ? 'Pro' : 'Expert');

export interface Placed { slug: string; title: string; idea: string; needs: string[]; topic: string; order: number; n: number; module: Module }
export const placed: Placed[] = curriculum.flatMap((m) => m.topics
  .flatMap(([topic, list]) => list.map(([slug, title, idea, needs]) => ({ slug, title, idea, needs: needs?.split(' ') ?? [], topic, module: m })))
  .map((p, i) => ({ ...p, n: i + 1, order: 0 })));
placed.forEach((p, i) => { p.order = i + 1; });
export const place = new Map(placed.map((p) => [p.slug, p]));
export const freeSlugs = placed.filter((p) => p.n <= FREE_PER_MODULE).map((p) => p.slug);
