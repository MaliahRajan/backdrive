import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: 'A joint has parent "forearm", child "gripper" and origin xyz "0.15 0 0". Where is the gripper’s frame?', right: '0.15 m from the forearm’s frame, along the forearm frame’s x axis', wrong: ['0.15 m from the root link’s frame, whatever the pose', '0.15 m from the gripper’s own centre of mass', '0.15 m from the forearm’s centre of mass'], why: 'A joint origin is measured from the parent link’s frame, so the child follows the parent as it moves.' },
    { q: 'A box 0.15 m long is drawn half behind its joint, but the next joint and the hand are in the right places. What is wrong?', right: 'The origin inside visual is missing or wrong', wrong: ['The joint origin of the next joint is wrong', 'The joint axis has the wrong sign', 'The mass in inertial is too small'], why: 'The visual origin moves only the drawn shape. A box is centred on it.' },
    { q: 'A file agrees with the robot with every angle at zero, but not with the elbow bent. Which mistake fits?', right: 'The elbow axis points the wrong way', wrong: ['The upper arm length in the elbow origin is wrong', 'The forearm length in the wrist origin is wrong', 'The file has no inertial entries'], why: 'A wrong length shows at zero too. An axis only matters once the joint turns.' },
  ],
  check: [
    { q: 'Which structure can plain URDF not describe?', right: 'A closed loop of links, such as a four-bar linkage', wrong: ['A torso with two arms', 'A sliding joint', 'A camera fixed to a link'], why: 'URDF is a tree: each link has at most one parent.' },
    { q: 'Why might a collision shape be a plain box while the visual shape is a detailed mesh?', right: 'Testing contact between simple shapes takes much less computing', wrong: ['A simulator cannot read mesh files at all', 'A box makes the link weigh less', 'Visual shapes are what touch things, so the box is ignored'], why: 'Contact is worked out from the collision shape, and simple shapes are quick to test.' },
    { q: 'An inertia entry passes the check that no value exceeds the sum of the other two. What does that show?', right: 'The numbers are not ruled out, but they may still be far from the real part', wrong: ['The numbers match the real part', 'The mass must be correct', 'The collision shape is correct'], why: '1, 1 and 1 passes the check and is wildly wrong for a small link.' },
  ],
} satisfies LessonQuiz;
