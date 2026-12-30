/** The pages under /workbench. `lab` names a file in src/labs/ui. */
export interface Item { id: string; lab: string; kind: 'Robot' | 'Bench'; title: string; summary: string; note: string; lessons: string[] }

const MODEL = 'Simplified shapes, not a product, and the joints do not move. Names, timings and connections are examples, and no robotics engineer has reviewed them.';
const SUMS = 'A simple model in your browser. The numbers are examples, not measurements, and no robotics engineer has reviewed it.';
const robot = (id: string, lab: string, title: string, summary: string, lessons: string[] = []): Item => ({ id, lab, kind: 'Robot', title, summary, note: MODEL, lessons });
const bench = (id: string, lab: string, title: string, summary: string, lessons: string[]): Item => ({ id, lab, kind: 'Bench', title, summary, note: SUMS, lessons });

export const workbench: Item[] = [
  robot('rover', 'wb-rover', 'Rover with an arm', 'Wheels, motors, lidar and a small arm.'),
  robot('arm', 'wb-arm', 'Six-joint arm', 'Six joints, their sensors and a gripper.'),
  robot('dog', 'wb-dog', 'Robot dog', 'Four legs, a motion sensor and the bus that joins them.'),
  robot('drone', 'wb-drone', 'Drone', 'Four motors, their speed controllers and the flight controller.'),
  robot('board', 'board-3d', 'Controller board', 'An add-on board for a robot computer.', ['robot-hat']),
  bench('reach', 'wb-reach', 'Reach', 'Drag a target and a three-link arm follows, within its joint limits.', ['inverse-geometry', 'numerical-ik']),
  bench('paths', 'wb-paths', 'Paths', 'Paint walls, then compare A* with a random tree.', ['a-star', 'sampling-planners']),
  bench('mapping', 'wb-mapping', 'Mapping', 'Drive a robot round a room and watch its map fill in.', ['occupancy-maps', 'slam']),
  bench('gripping', 'wb-grip', 'Gripping', 'Pick a gripper and a squeeze, then lift.', ['grippers', 'grasp-geometry']),
];
