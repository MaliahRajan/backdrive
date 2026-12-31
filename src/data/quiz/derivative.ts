import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A joint sits exactly on target and is tapped, so it starts to move. What pushes back first?", right: "The derivative term, because the joint has speed", wrong: ["The proportional term, because the error is large", "Gravity compensation", "Nothing until it has moved a long way"], why: "The error is still nearly zero, but the speed is not." },
    { q: "The target jumps and the D term is taken from the error. What happens?", right: "A very large push for one loop", wrong: ["A gentle start", "No push at all", "A steady extra push for ever"], why: "The jump in error looks like an enormous speed for one reading." },
    { q: "The loop is made ten times faster and the speed is still worked out from two readings. What happens to the noise in the D term?", right: "It gets about ten times larger", wrong: ["It gets about ten times smaller", "It stays the same", "It disappears"], why: "The same flicker is divided by a time ten times shorter." },
  ],
  check: [
    { q: "A loaded arm sags under proportional control. What does adding Kd do to the resting sag?", right: "Nothing", wrong: ["Removes it", "Doubles it", "Halves it"], why: "At rest the speed is zero, so the D term is zero." },
    { q: "What happens with far more derivative gain than needed?", right: "The joint approaches the target slowly", wrong: ["The joint swings more", "The sag grows", "The sensor gets noisier"], why: "Too much damping is like moving through thick oil." },
    { q: "What does a very slow filter on the speed cause?", right: "A late brake, so the swinging can return", wrong: ["More noise", "A larger derivative kick", "A larger sag"], why: "Smoothing means remembering old values, so the speed is out of date." },
  ],
} satisfies LessonQuiz;
