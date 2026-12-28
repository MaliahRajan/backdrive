import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Both ends of a joint-space move are clear of obstacles. What follows for the move?", right: "Nothing yet, until poses along it are checked", wrong: ["It is clear, because joint moves are straight", "It is clear if the hand stays above the table", "It must collide"], why: "A link can pass through an obstacle between two clear poses." },
    { q: "Why does a planner for a six-joint arm sample random poses instead of searching a fine grid of them all?", right: "The grid has far too many cells to build and search", wrong: ["A grid cannot hold angles", "Random paths are always shortest", "Sampling needs no collision checks"], why: "With 50 values for each of six joints there are about 16 billion cells." },
    { q: "The hand grips a long tool. What must the planning scene be told?", right: "That the tool is attached to the hand, with its shape", wrong: ["Only the tool's mass", "Nothing, since the gripper is already modelled", "That the tool is a fixed obstacle on the table"], why: "An attached object moves with the arm and must be checked against the world." },
  ],
  check: [
    { q: "What does a sampling planner's raw result usually lack?", right: "Times, speeds and accelerations", wrong: ["A start pose", "Joint angles", "A collision-free route"], why: "It is a path; time parameterisation turns it into a trajectory." },
    { q: "What is the risk of checking a motion at widely spaced poses?", right: "A thin obstacle can lie between two checks and be missed", wrong: ["Planning becomes much slower", "Clear moves are reported as hits", "The arm moves more slowly"], why: "Only the checked poses are tested." },
    { q: "A joint turns 20° with a top speed of 60°/s and acceleration of 80°/s². Which time is shortest possible, starting and ending at rest?", right: "1.0 s", wrong: ["0.33 s", "0.25 s", "1.5 s"], why: "The move is too short to reach full speed: 2 √(20 / 80) = 1.0 s." },
  ],
} satisfies LessonQuiz;
