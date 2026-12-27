# Relevance review of the curriculum (27 December 2026)

## Evidence
- Modern Robotics (Lynch, Park), chapters: configuration space, rigid-body motions, forward, velocity and inverse kinematics, closed chains, dynamics, trajectories, motion planning, control, grasping, **wheeled mobile robots**. https://hades.mech.northwestern.edu/index.php/Modern_Robotics
- Cornell CS 5750, Fall 2026: ROS, kinematics (**mobile robot** and arm), state estimation, planning, controls (PID, force control, LQR, MPC). https://www.cs.cornell.edu/courses/cs5750/2026fa/syllabus/
- Purdue CS 45800, Fall 2026: perception and localisation, planning, PID control, learning. https://qureshiahmed.github.io/fall26.html
- Skillenai, 169 robotics software postings, 90 days to 25 December 2026: C++ 80.5%, Python 75.7%, Linux 34.9%, sensor fusion 32.5%, computer vision 30.8%, CI/CD 30.2%, motion planning 26%, ROS 2 26%, Docker 25.4%. https://skillenai.com/data/role/robotics-software-engineer
- A few robot-learning postings (search summary, not a sample): imitation learning, reinforcement learning, sim-to-real, VLA models.

Limits: Probabilistic Robotics could not be retrieved. Job data is one aggregator. The evidence supports subjects and modules; the level of each lesson is my judgement.

## Modules
| Module | Evidence | Verdict |
|---|---|---|
| Toolkit (optional) | C++, Python, Linux, Docker lead the job data | **Make it Core, not optional** |
| Robot maths | MR; Cornell | Keep |
| Electronics and power | Hobby builds; little in syllabi or job data | Keep, Core for builders |
| Motors and actuators | Hobby builds; actuation in courses | Keep |
| Control | MR; Cornell; Purdue | Keep |
| Kinematics | MR; Cornell; Purdue | Keep, **add wheeled robots** |
| Dynamics and balance | MR | Keep |
| Sensing and estimation | Cornell; Purdue; sensor fusion 32.5% | Keep |
| Vision and perception | Computer vision 30.8% | Keep |
| Planning and navigation | MR; Cornell; Purdue; 26% | Keep |
| Manipulation | MR; robot-learning postings | Keep |
| Robot software | ROS 2; Cornell | Keep; voice does not fit the evidence |
| Simulation and RL | Purdue; postings | Keep |
| Robot learning | Postings | Keep |

## Structural changes (approved and applied, 27 December 2026)
1. **Add** `wheeled-robots` (differential drive and wheel kinematics) to Kinematics.
2. **Make Toolkit a normal module** and expand C++ to two lessons.
3. **Voice**: no source mentions it. Removed from the course; its project stays.
4. **Rename** nine drafts to say what they teach: Spin a servo → Smart servos; Design a board → Board design with KiCad; Wire the brain → Wiring the robot computer; Model your robot → Robot description files; Give it eyes → Filtering and colour; Simulate physics → Simulation and timesteps; Teach it to walk → Reward design; Run the brain → Running a policy on board; Teach it new tricks → Behaviour cloning.
5. **One grouping**: replace the home page's three "tracks" with the three fields used on Learn.

## Second check (27 December 2026): levels and four more lessons
| Finding | Source |
|---|---|
| Deep learning comes before imitation learning and reinforcement learning; PyTorch or similar and probability are required | Cornell CS 4756, Spring 2026. https://www.cs.cornell.edu/courses/cs4756/2026sp/ |
| Homework 1 is PyTorch, before control, imitation learning and RL (read from folder names only) | ETH Robot Learning 2026. https://github.com/mees-robot-learning-course/ethz-course-2026 |
| Kinematics, estimation, planning and control are the core | Cornell CS 5750, Fall 2026; Modern Robotics (links above) |
| 6,606 postings, January to October 2026: Python 53%, controls 39%, ROS 37%, embedded 31%, ML 25%, motion planning 21%, vision 19%, SLAM 16%, PLC 14%. These are mentions, not requirements | Kello. https://kello.ai/blog/robotics-engineer-salary/ |
| ROS 2 Lyrical is the current long-term release, supported to May 2031; Jazzy to May 2029 | https://docs.ros.org |

The Skillenai page cited above showed no data ("still being computed") when fetched for this check, so do not lean on its figures.

Added: `neural-networks` and `training-networks` (Perception), `ros2-control` (Control), `nav2` (Planning). PLCs and factory automation stay out: a different career path.

## Pro lessons (Beginner lessons are listed in `src/data/curriculum.ts`; the rest are Expert)
can-rs485, backdrivability, state-space, lqr, mpc, numerical-ik, singularities, equations-of-motion, inverted-pendulum, gaits, extended-kalman, particle-filter, trajectory-optimisation, grasp-geometry, force-impedance, gpu-simulation, policy-gradients, ppo, domain-randomisation, action-chunking, diffusion-policies, vla, world-models.

## Building the robot (27 December 2026, asked for by the owner)
The user asked for the hands-on side: 3D printing, components, connections and soldering. The job data above does not support it; the case is the hobby-builder half of the audience.
- **Add module** `build`, Building the robot, after Motors in Robot engineering: 8 lessons from bench tools to a two-joint arm.
- **Fill gaps** found on a second pass (judgement, not new research): `power-safety` and `robot-computers` in Electronics, `range-sensors` in Sensing.
- No published lesson moved, so the free and paid sets for published lessons are unchanged.
- Nothing hands-on can be tested by the course author. The arm build waits for someone who can make it.
