/** What is in the Lab. Each but the duck names a file in src/labs/ui. */
export interface Experiment { id: string; title: string; goal: string; summary: string; icon: string; note: string; lessons: string[] }
const SIM = 'A simplified simulation in your browser, made for learning. It is not a model of a product, and no robotics engineer has reviewed it.';

export const experiments: Experiment[] = [
  { id: 'rover', title: 'Rover', goal: 'Get to the flag, then teach it to drive itself.', summary: 'Drive by hand or write three rules, while the lidar draws the map.', icon: '🚙', note: SIM, lessons: ['what-is-a-robot', 'range-sensors', 'occupancy-maps'] },
  { id: 'arm', title: 'Arm', goal: 'Pick up the blocks and stack them.', summary: 'Say where the gripper should be; the arm works out its own joint angles.', icon: '🦾', note: SIM, lessons: ['inverse-geometry', 'joints-dof', 'grippers'] },
  { id: 'balance', title: 'Balancer', goal: 'Keep it upright, push it, and bring it home.', summary: 'Tune the four numbers that stop a two-wheeled robot falling over.', icon: '⚖️', note: SIM, lessons: ['proportional', 'derivative', 'lqr'] },
  { id: 'drone', title: 'Drone', goal: 'Hover, fly through the hoops, then fight the wind.', summary: 'Tune a flying controller and see what each term is for.', icon: '🚁', note: SIM, lessons: ['proportional', 'integral', 'saturation-safety'] },
];
