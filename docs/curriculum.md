# Curriculum status

Written by `node scripts/check-lessons.mjs --write-status`. 20 of 173 lessons pass · 9 short drafts · 0 failing · 144 not started.

Sales stay closed (`SALES_OPEN` unset) until every lesson passes.

## Robot basics

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | What a robot is | `what-is-a-robot` | not started |
| 2 | Sense, think, act | `sense-think-act` | not started |
| 3 | Speed, force and torque in plain words | `force-speed-torque` | not started |
| 4 | Make a simulated robot move | `first-simulation` | not started |
| 5 | How to find a fault | `fault-finding` | not started |

## Programming

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Python from zero | `python-basics` | not started |
| 2 | Functions and data in Python | `python-functions` | not started |
| 3 | Python with NumPy | `python-numpy` | not started |
| 4 | Plotting and logs | `plotting-logs` | not started |
| 5 | State machines | `state-machines` | not started |
| 6 | Shell and Linux | `shell-linux` | not started |
| 7 | Git | `git-basics` | not started |
| 8 | C++ basics | `cpp-basics` | not started |
| 9 | C++ for robot code | `cpp-robots` | not started |
| 10 | Containers | `containers` | not started |

## Robot maths

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Trigonometry for robots | `trigonometry` | not started |
| 2 | Vectors | `vectors` | not started |
| 3 | Dot and cross products | `dot-cross` | not started |
| 4 | Matrices | `matrices` | not started |
| 5 | Rotation in 2D | `rotation-2d` | not started |
| 6 | Rotation in 3D | `rotation-3d` | not started |
| 7 | Quaternions | `quaternions` | not started |
| 8 | Homogeneous transforms | `transforms` | not started |
| 9 | Frame trees | `frame-trees` | not started |
| 10 | Rates and sums: the calculus you need | `rates-sums` | not started |
| 11 | Derivatives and Jacobians | `derivatives-jacobians` | not started |
| 12 | Least squares and optimisation | `least-squares` | not started |

## Electronics and power

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Voltage and current | `voltage-current` | not started |
| 2 | Power and batteries | `power-batteries` | not started |
| 3 | Regulators | `regulators` | not started |
| 4 | Fuses, switches and emergency stops | `power-safety` | not started |
| 5 | Choosing a robot computer | `robot-computers` | not started |
| 6 | GPIO and PWM | `gpio-pwm` | not started |
| 7 | Analogue signals and sampling | `analogue-signals` | not started |
| 8 | I2C, SPI and UART | `serial-buses` | not started |
| 9 | CAN and RS-485 | `can-rs485` | not started |
| 10 | Board design with KiCad | `kicad` | short draft |
| 11 | Wiring the robot computer | `robot-hat` | short draft |

## Motors and actuators

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | The DC motor | `dc-motor` | passes |
| 2 | Brushless motors | `brushless-motor` | passes |
| 3 | Steppers and hobby servos | `steppers-servos` | passes |
| 4 | Gearing and torque | `gearing-torque` | passes |
| 5 | Backdrivability | `backdrivability` | passes |
| 6 | Encoders | `encoders` | passes |
| 7 | Smart servos | `dynamixel` | passes |
| 8 | Choosing a motor | `choosing-motor` | passes |
| 9 | Pneumatic, hydraulic and series elastic actuators | `other-actuators` | not started |

## Mechanisms and building

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Linkages and mechanisms | `linkages` | not started |
| 2 | Loads, stiffness and materials | `loads-materials` | not started |
| 3 | Designing parts in CAD | `cad` | not started |
| 4 | 3D printing | `printing-3d` | not started |
| 5 | Bench tools and the multimeter | `bench-tools` | passes |
| 6 | Soldering | `soldering` | passes |
| 7 | Wire, connectors and crimping | `wiring-connectors` | not started |
| 8 | Wiring a whole robot | `wiring-harness` | not started |
| 9 | Fasteners, bearings and assembly | `mechanical-assembly` | not started |
| 10 | Build a two-joint arm | `first-build` | not started |

## Robot software

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Real-time loops | `realtime-loops` | not started |
| 2 | Microcontroller firmware | `firmware` | not started |
| 3 | Interrupts and timers | `interrupts-timers` | not started |
| 4 | ROS 2 nodes | `ros2-nodes` | not started |
| 5 | ROS 2 topics | `ros2-topics` | not started |
| 6 | Services and actions | `ros2-services-actions` | not started |
| 7 | Transforms in ROS 2 | `ros2-transforms` | not started |
| 8 | Launch and parameters | `ros2-launch` | not started |
| 9 | Recording and replay | `ros2-bags` | not started |
| 10 | Testing and deployment | `testing-deployment` | not started |

## Control

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Feedback control | `feedback` | passes |
| 2 | Proportional control | `proportional` | passes |
| 3 | The integral term | `integral` | passes |
| 4 | The derivative term | `derivative` | passes |
| 5 | Tuning a PID | `pid-tuning` | passes |
| 6 | Feedforward | `feedforward` | passes |
| 7 | Saturation and safety | `saturation-safety` | passes |
| 8 | State space | `state-space` | passes |
| 9 | LQR | `lqr` | passes |
| 10 | Model predictive control | `mpc` | passes |
| 11 | Stability and Lyapunov | `stability` | not started |

## Kinematics

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Joints and degrees of freedom | `joints-dof` | not started |
| 2 | Forward kinematics | `forward-kinematics` | not started |
| 3 | Denavit-Hartenberg parameters | `dh-parameters` | not started |
| 4 | Inverse kinematics by geometry | `inverse-geometry` | not started |
| 5 | The robot Jacobian | `jacobians` | not started |
| 6 | Numerical inverse kinematics | `numerical-ik` | not started |
| 7 | Singularities | `singularities` | not started |
| 8 | Parallel and closed-chain robots | `parallel-robots` | not started |
| 9 | Wheeled robots | `wheeled-robots` | not started |
| 10 | Trajectories | `trajectories` | not started |
| 11 | Robot description files | `robot-model` | short draft |
| 12 | Simulating in Gazebo | `gazebo` | not started |
| 13 | Controllers in ROS 2 | `ros2-control` | not started |

## Dynamics and balance

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Force and torque | `force-torque` | not started |
| 2 | Inertia | `inertia` | not started |
| 3 | Equations of motion | `equations-of-motion` | not started |
| 4 | Gravity compensation | `gravity-compensation` | not started |
| 5 | System identification | `system-identification` | not started |
| 6 | Contact and friction | `contact-friction` | not started |
| 7 | Centre of mass | `centre-of-mass` | not started |
| 8 | The inverted pendulum | `inverted-pendulum` | not started |
| 9 | Gaits | `gaits` | not started |
| 10 | Whole-body control | `whole-body-control` | not started |

## Sensing and estimation

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Noise | `sensor-noise` | not started |
| 2 | The IMU | `imu` | not started |
| 3 | Distance sensors and lidar | `range-sensors` | not started |
| 4 | Force and touch sensing | `force-touch` | not started |
| 5 | Wheel and leg odometry | `odometry` | not started |
| 6 | The complementary filter | `complementary-filter` | not started |
| 7 | Probability and Bayes | `bayes` | not started |
| 8 | Kalman filter in one dimension | `kalman-1d` | not started |
| 9 | The Kalman filter | `kalman` | not started |
| 10 | The extended Kalman filter | `extended-kalman` | not started |
| 11 | The particle filter | `particle-filter` | not started |
| 12 | Sensor fusion | `sensor-fusion` | not started |

## Planning and navigation

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Configuration space | `configuration-space` | not started |
| 2 | Collision checking | `collision-checking` | not started |
| 3 | Graph search | `graph-search` | not started |
| 4 | A* | `a-star` | not started |
| 5 | Sampling planners | `sampling-planners` | not started |
| 6 | Trajectory optimisation | `trajectory-optimisation` | not started |
| 7 | Path following | `path-following` | not started |
| 8 | Local avoidance | `local-avoidance` | not started |
| 9 | Occupancy maps | `occupancy-maps` | not started |
| 10 | Localisation | `localisation` | not started |
| 11 | SLAM | `slam` | not started |
| 12 | Behaviour trees | `behaviour-trees` | not started |
| 13 | Navigation with Nav2 | `nav2` | not started |

## Vision and perception

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Images as numbers | `images` | not started |
| 2 | Filtering and colour | `opencv` | short draft |
| 3 | Edges and features | `edges-features` | not started |
| 4 | The camera model | `camera-model` | not started |
| 5 | Calibration | `calibration` | not started |
| 6 | Stereo and depth | `stereo-depth` | not started |
| 7 | Point clouds | `point-clouds` | not started |
| 8 | Fiducial markers | `fiducial-markers` | not started |
| 9 | Visual odometry | `visual-odometry` | not started |
| 10 | Neural networks | `neural-networks` | not started |
| 11 | Training a network in PyTorch | `training-networks` | not started |
| 12 | Learned detection | `learned-detection` | not started |
| 13 | Object pose | `object-pose` | not started |
| 14 | Attention and transformers | `transformers` | not started |

## Manipulation

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Grippers | `grippers` | not started |
| 2 | Grasp geometry | `grasp-geometry` | not started |
| 3 | Grasp detection | `grasp-detection` | not started |
| 4 | Pick and place | `pick-place` | not started |
| 5 | Force and impedance | `force-impedance` | not started |
| 6 | Motion planning for arms | `arm-motion-planning` | not started |
| 7 | Failure and recovery | `failure-recovery` | not started |
| 8 | Mobile manipulation | `mobile-manipulation` | not started |

## Simulation and reinforcement learning

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Simulation and timesteps | `mujoco` | short draft |
| 2 | Contacts in simulation | `sim-contacts` | not started |
| 3 | GPU simulation | `gpu-simulation` | not started |
| 4 | The reinforcement learning loop | `rl-loop` | not started |
| 5 | Value functions and Q-learning | `value-functions` | not started |
| 6 | Policy gradients | `policy-gradients` | not started |
| 7 | PPO | `ppo` | not started |
| 8 | Reward design | `walking` | short draft |
| 9 | Motion imitation | `motion-imitation` | not started |
| 10 | Domain randomisation | `domain-randomisation` | not started |
| 11 | Sim to real | `sim-to-real` | not started |
| 12 | Running a policy on board | `onnx` | short draft |

## Robot learning

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Demonstrations and teleoperation | `teleoperation` | not started |
| 2 | Robot datasets | `datasets` | not started |
| 3 | Behaviour cloning | `lerobot` | short draft |
| 4 | Action chunking | `action-chunking` | not started |
| 5 | Diffusion policies | `diffusion-policies` | not started |
| 6 | Vision-language-action models | `vla` | not started |
| 7 | World models | `world-models` | not started |
| 8 | Evaluating a policy | `policy-evaluation` | not started |

## Whole robots

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Working next to people | `working-with-people` | not started |
| 2 | Risk assessment and standards | `risk-standards` | not started |
| 3 | Putting a system together | `system-integration` | not started |
| 4 | Capstone: a robot that does a job | `capstone` | not started |
| 5 | A whole robot | `microduck` | short draft |
