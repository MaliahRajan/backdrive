import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: 'In which order does the controller manager work in each cycle?', right: 'Read states, update controllers, write commands', wrong: ['Write commands, update controllers, never read', 'Update controllers, write commands, then wait for the states from the same cycle', 'Read commands, write states, update hardware'], why: 'Controllers need fresh states before they decide, and the hardware needs the decision before it can act.' },
    { q: 'A spawner reports that a velocity controller cannot be activated. The description has only position command interfaces. What fixes the cause?', right: 'Use hardware that offers a velocity command, described as such, or use a position controller', wrong: ['Raise the update rate', 'Activate the joint state broadcaster first', 'Restart the node that publishes the velocity commands'], why: 'A controller can only claim command interfaces that the hardware component offers.' },
    { q: 'Your launch works with mock components. What has this shown?', right: 'The names, files and connections fit together', wrong: ['The gains are right for the real motors', 'The arm cannot collide with itself', 'The real driver reads angles with the right sign'], why: 'Mock hardware only copies commands to states. It has no motors and no physics.' },
  ],
  check: [
    { q: 'Which part publishes joint_states in the set-up of this lesson?', right: 'The joint state broadcaster', wrong: ['The forward command controller', 'The spawner', 'robot_state_publisher'], why: 'The broadcaster reads state interfaces and publishes them. robot_state_publisher listens to that topic.' },
    { q: 'The forward controller is active. What happens when you try to activate a trajectory controller for the same joints and interfaces?', right: 'It is refused until the first one is deactivated', wrong: ['Both write, and the hardware averages them', 'The newer one silently takes over', 'The manager merges them into one'], why: 'A command interface can be claimed by one controller at a time.' },
    { q: 'In gz_ros2_control with a 100 Hz loop and position gain 0.1, what is a command of 1 rad from rest like?', right: 'The joint approaches it gradually, covering about a tenth of what remains at each update', wrong: ['The joint is at 1 rad after one update', 'The joint moves at 0.1 rad/s until it arrives', 'The joint overshoots and oscillates'], why: 'The speed is gain times error times rate, so each period covers that fraction of the error.' },
  ],
} satisfies LessonQuiz;
