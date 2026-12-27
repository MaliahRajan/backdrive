# Curriculum status

Written by `node scripts/check-lessons.mjs --write-status`. 20 of 138 lessons pass · 9 short drafts · 0 failing · 109 not started.

Sales stay closed (`SALES_OPEN` unset) until every lesson passes.

## Toolkit

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Shell and Linux | `shell-linux` | not started |
| 2 | Python with NumPy | `python-numpy` | not started |
| 3 | C++ basics | `cpp-basics` | not started |
| 4 | C++ for robot code | `cpp-robots` | not started |
| 5 | Git | `git-basics` | not started |
| 6 | Containers | `containers` | not started |
| 7 | Plotting and logs | `plotting-logs` | not started |

## Robot maths

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Vectors | `vectors` | not started |
| 2 | Dot and cross products | `dot-cross` | not started |
| 3 | Matrices | `matrices` | not started |
| 4 | Rotation in 2D | `rotation-2d` | not started |
| 5 | Rotation in 3D | `rotation-3d` | not started |
| 6 | Quaternions | `quaternions` | not started |
| 7 | Homogeneous transforms | `transforms` | not started |
| 8 | Frame trees | `frame-trees` | not started |
| 9 | Derivatives and Jacobians | `derivatives-jacobians` | not started |

## Electronics and power

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Voltage and current | `voltage-current` | not started |
| 2 | Power and batteries | `power-batteries` | not started |
| 3 | Regulators | `regulators` | not started |
| 4 | Fuses, switches and emergency stops | `power-safety` | not started |
| 5 | Choosing a robot computer | `robot-computers` | not started |
| 6 | GPIO and PWM | `gpio-pwm` | not started |
| 7 | I2C, SPI and UART | `serial-buses` | not started |
| 8 | CAN and RS-485 | `can-rs485` | not started |
| 9 | Board design with KiCad | `kicad` | short draft |
| 10 | Wiring the robot computer | `robot-hat` | short draft |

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

## Building the robot

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Bench tools and the multimeter | `bench-tools` | passes |
| 2 | Soldering | `soldering` | passes |
| 3 | Wire, connectors and crimping | `wiring-connectors` | not started |
| 4 | Wiring a whole robot | `wiring-harness` | not started |
| 5 | Designing parts in CAD | `cad` | not started |
| 6 | 3D printing | `printing-3d` | not started |
| 7 | Fasteners, bearings and assembly | `mechanical-assembly` | not started |
| 8 | Build a two-joint arm | `first-build` | not started |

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
| 8 | Controllers in ROS 2 | `ros2-control` | not started |
| 9 | State space | `state-space` | passes |
| 10 | LQR | `lqr` | passes |
| 11 | Model predictive control | `mpc` | passes |

## Kinematics

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Joints and degrees of freedom | `joints-dof` | not started |
| 2 | Forward kinematics | `forward-kinematics` | not started |
| 3 | Inverse kinematics by geometry | `inverse-geometry` | not started |
| 4 | The robot Jacobian | `jacobians` | not started |
| 5 | Numerical inverse kinematics | `numerical-ik` | not started |
| 6 | Singularities | `singularities` | not started |
| 7 | Wheeled robots | `wheeled-robots` | not started |
| 8 | Trajectories | `trajectories` | not started |
| 9 | Robot description files | `robot-model` | short draft |

## Dynamics and balance

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Force and torque | `force-torque` | not started |
| 2 | Inertia | `inertia` | not started |
| 3 | Equations of motion | `equations-of-motion` | not started |
| 4 | Gravity compensation | `gravity-compensation` | not started |
| 5 | Contact and friction | `contact-friction` | not started |
| 6 | Centre of mass | `centre-of-mass` | not started |
| 7 | The inverted pendulum | `inverted-pendulum` | not started |
| 8 | Gaits | `gaits` | not started |

## Sensing and estimation

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Noise | `sensor-noise` | not started |
| 2 | The IMU | `imu` | not started |
| 3 | Distance sensors and lidar | `range-sensors` | not started |
| 4 | The complementary filter | `complementary-filter` | not started |
| 5 | Probability and Bayes | `bayes` | not started |
| 6 | Kalman filter in one dimension | `kalman-1d` | not started |
| 7 | The Kalman filter | `kalman` | not started |
| 8 | The extended Kalman filter | `extended-kalman` | not started |
| 9 | Wheel and leg odometry | `odometry` | not started |
| 10 | The particle filter | `particle-filter` | not started |
| 11 | Sensor fusion | `sensor-fusion` | not started |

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
| 9 | Neural networks | `neural-networks` | not started |
| 10 | Training a network in PyTorch | `training-networks` | not started |
| 11 | Learned detection | `learned-detection` | not started |

## Planning and navigation

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Configuration space | `configuration-space` | not started |
| 2 | Graph search | `graph-search` | not started |
| 3 | A* | `a-star` | not started |
| 4 | Sampling planners | `sampling-planners` | not started |
| 5 | Trajectory optimisation | `trajectory-optimisation` | not started |
| 6 | Local avoidance | `local-avoidance` | not started |
| 7 | Occupancy maps | `occupancy-maps` | not started |
| 8 | Localisation | `localisation` | not started |
| 9 | SLAM | `slam` | not started |
| 10 | Behaviour trees | `behaviour-trees` | not started |
| 11 | Navigation with Nav2 | `nav2` | not started |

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

## Robot software

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Real-time loops | `realtime-loops` | not started |
| 2 | Microcontroller firmware | `firmware` | not started |
| 3 | ROS 2 nodes | `ros2-nodes` | not started |
| 4 | ROS 2 topics | `ros2-topics` | not started |
| 5 | Services and actions | `ros2-services-actions` | not started |
| 6 | Transforms in ROS 2 | `ros2-transforms` | not started |
| 7 | Launch and parameters | `ros2-launch` | not started |
| 8 | Recording and replay | `ros2-bags` | not started |
| 9 | Testing and deployment | `testing-deployment` | not started |

## Simulation and reinforcement learning

| # | Lesson | Slug | Status |
|---|---|---|---|
| 1 | Simulation and timesteps | `mujoco` | short draft |
| 2 | Contacts in simulation | `sim-contacts` | not started |
| 3 | GPU simulation | `gpu-simulation` | not started |
| 4 | The reinforcement learning loop | `rl-loop` | not started |
| 5 | Policy gradients | `policy-gradients` | not started |
| 6 | PPO | `ppo` | not started |
| 7 | Reward design | `walking` | short draft |
| 8 | Domain randomisation | `domain-randomisation` | not started |
| 9 | Sim to real | `sim-to-real` | not started |
| 10 | Running a policy on board | `onnx` | short draft |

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
| 9 | A whole robot | `microduck` | short draft |
