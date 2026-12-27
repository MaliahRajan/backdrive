# Proposed course structure (superseded: see src/data/curriculum.ts)

27 December 2026. Field > Module > Topic > Lesson. **New** marks a lesson that does not exist yet.
4 fields, 17 modules, 168 lessons (138 existing, 30 new). No existing lesson is dropped or renamed. Levels stay on each lesson.

## Why
| Gap today | Evidence |
|---|---|
| No entry for a newcomer: the first module opens with the Linux shell | WPI RBE 1001 and Modern Robotics ("Preview") open with an overview |
| `python-numpy` assumes Python | WPI RBE 100X and Michigan ROB 102 teach programming first; Hugging Face asks for basic Python |
| No trigonometry or calculus before they are used | Michigan ROB 201; Correll, Introduction to Autonomous Robots has a trigonometry chapter (file list only) |
| No mechanisms, materials or loads | Michigan ROB 203; WPI RBE 1001 and 2001 |
| Sensor signals, interrupts and state machines missing | Michigan ROB 310; WPI RBE 2002 and 2020 |
| No human-robot interaction or social questions | Michigan ROB 204, 340, 440; WPI RBE 3100 and 4601 |
| System identification missing | Tedrake, Underactuated Robotics, chapter 18 |
| Mobile manipulation and touch missing | Tedrake, Robotic Manipulation, chapters 7 and 12 |
| Closed chains and DH parameters missing | Modern Robotics, chapter 7 and appendix C |

Weak evidence: whole systems and field debugging rest on recruiter and career sites. Stability, whole-body control and "other actuators" are partly my judgement.

Left out: drones, marine and multi-robot (Michigan teaches all three) and PLCs (WPI, industrial robotics).

Sources: https://robotics.umich.edu/academics/courses/complete-course-list/ · https://www.wpi.edu/academics/calendar-courses/course-descriptions/107406/robotics-engineering · https://hades.mech.northwestern.edu/index.php/Modern_Robotics · https://manipulation.csail.mit.edu/ · https://underactuated.csail.mit.edu/ · https://huggingface.co/learn/robotics-course/en/unit0/1

## Foundations

### Robot basics (new module)
- **What a robot is:** **New** What a robot is; **New** Sense, think, act; **New** The parts of a robot; **New** Kinds of robot
- **First steps:** **New** Speed, force and torque in plain words; **New** Make a simulated robot move; **New** How to find a fault

### Programming (was Toolkit)
- **Python:** **New** Python from zero; **New** Functions and data in Python; Python with NumPy; **New** State machines
- **C++:** C++ basics; C++ for robot code
- **Tools:** Shell and Linux; Git; Containers; Plotting and logs

### Robot maths
- **Angles and directions:** **New** Trigonometry for robots; Vectors; Dot and cross products
- **Rotating and placing things:** Matrices; Rotation in 2D; Rotation in 3D; Quaternions; Homogeneous transforms; Frame trees
- **Change over time:** **New** Rates and sums: the calculus you need; Derivatives and Jacobians

## Robot engineering

### Electronics and power
- **Power:** Voltage and current; Power and batteries; Regulators; Fuses, switches and emergency stops
- **Computers and signals:** Choosing a robot computer; GPIO and PWM; **New** Analogue signals and sampling; I2C, SPI and UART; CAN and RS-485
- **Boards:** Board design with KiCad; Wiring the robot computer

### Motors and actuators
- **Motors:** The DC motor; Brushless motors; Steppers and hobby servos
- **Drive and sense:** Gearing and torque; Backdrivability; Encoders; Smart servos
- **Choosing:** Choosing a motor; **New** Pneumatic, hydraulic and series elastic actuators

### Mechanisms and building
- **Design:** **New** Linkages and mechanisms; **New** Loads, stiffness and materials; Designing parts in CAD; 3D printing
- **Bench work:** Bench tools and the multimeter; Soldering; Wire, connectors and crimping; Wiring a whole robot
- **Assembly:** Fasteners, bearings and assembly; Build a two-joint arm

### Robot software
- **On the microcontroller:** Real-time loops; Microcontroller firmware; **New** Interrupts and timers
- **ROS 2:** ROS 2 nodes; ROS 2 topics; Services and actions; Transforms in ROS 2; Launch and parameters; Recording and replay
- **Shipping:** Testing and deployment

### Robots with people (new module)
- **Safety and people:** **New** Working next to people; **New** Safety standards and risk assessment; **New** Privacy and ethics
- **Whole systems:** **New** Putting a system together; **New** Debugging a robot in the field; **New** Capstone: a robot that does a job

## Motion and navigation

### Control
- **PID:** Feedback control; Proportional control; The integral term; The derivative term; Tuning a PID; Feedforward; Saturation and safety; Controllers in ROS 2
- **Model-based:** State space; LQR; Model predictive control; **New** Stability and Lyapunov

### Kinematics
- **Arms:** Joints and degrees of freedom; Forward kinematics; **New** Denavit-Hartenberg parameters; Inverse kinematics by geometry; The robot Jacobian; Numerical inverse kinematics; Singularities; **New** Parallel and closed-chain robots
- **Mobile and paths:** Wheeled robots; Trajectories; Robot description files

### Dynamics and balance
- **Dynamics:** Force and torque; Inertia; Equations of motion; Gravity compensation; **New** System identification; Contact and friction
- **Balance and walking:** Centre of mass; The inverted pendulum; Gaits; **New** Whole-body control

### Sensing and estimation
- **Sensors:** Noise; The IMU; Distance sensors and lidar; **New** Force and touch sensing
- **Filters:** The complementary filter; Probability and Bayes; Kalman filter in one dimension; The Kalman filter; The extended Kalman filter; The particle filter
- **Where am I:** Wheel and leg odometry; Sensor fusion

### Planning and navigation
- **Planning:** Configuration space; Graph search; A*; Sampling planners; Trajectory optimisation; Local avoidance
- **Maps and navigation:** Occupancy maps; Localisation; SLAM; Behaviour trees; Navigation with Nav2

## Robot AI

### Vision and perception
- **Images:** Images as numbers; Filtering and colour; Edges and features
- **3D:** The camera model; Calibration; Stereo and depth; Point clouds; Fiducial markers
- **Learned vision:** Neural networks; Training a network in PyTorch; Learned detection

### Manipulation
- **Grasping:** Grippers; Grasp geometry; Grasp detection; Pick and place
- **Arms at work:** Force and impedance; Motion planning for arms; Failure and recovery; **New** Mobile manipulation

### Simulation and reinforcement learning
- **Simulation:** Simulation and timesteps; Contacts in simulation; GPU simulation
- **Reinforcement learning:** The reinforcement learning loop; Policy gradients; PPO; Reward design
- **To the real robot:** Domain randomisation; Sim to real; Running a policy on board

### Robot learning
- **Data:** Demonstrations and teleoperation; Robot datasets
- **Policies:** Behaviour cloning; Action chunking; Diffusion policies; Vision-language-action models; World models
- **Checking:** Evaluating a policy; A whole robot

