import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A step from 0° to 40° peaks at 46°. What is the overshoot?", right: "15%", wrong: ["6%", "46%", "115%"], why: "The joint went 6° past the target, and 6 / 40 = 0.15." },
    { q: "Your joint rests a few degrees short and does not ring. Which gain do you raise first to close the gap completely?", right: "Ki", wrong: ["Kd", "Kp until the gap is zero", "None: recalibrate the sensor"], why: "Only the integral keeps adding torque while an error remains. More Kp shrinks the gap but does not remove it." },
    { q: "You measure Ku = 5 N·m/rad and Tu = 0.4 s. What is Kp by the classic Ziegler-Nichols rule?", right: "3 N·m/rad", wrong: ["2 N·m/rad", "5 N·m/rad", "8.3 N·m/rad"], why: "Classic PID takes Kp = 0.6 × Ku = 3." },
    { q: "Gains that were fine now give a slow, sagging start after you fit a heavier gripper. What should you do?", right: "Test again with the new load and retune within the safe limits", wrong: ["Nothing: PID gains suit any load", "Raise the torque limit to the maximum at once", "Set Kd to zero"], why: "Inertia and holding torque both changed, so the plant you tuned for no longer exists." },
  ],
  check: [
    { q: "What does settling time measure?", right: "When the response enters the band round the target and stays there", wrong: ["When it first touches the target", "The time from 10% to 90%", "The time of the highest peak"], why: "A response can cross the target early and leave again, so the last exit is what counts." },
    { q: "Why can the classic Ziegler-Nichols gains behave badly on your joint?", right: "They aim for a lively response and ignore gravity, so they are only a starting point", wrong: ["They only work with Ki = 0", "They need a sensor with no lag", "They are meant for heating only"], why: "The rule uses two numbers from one test and knows nothing else about your machine or what overshoot you accept." },
    { q: "Before raising gains on a real arm, which step matters most?", right: "Limit the torque and make sure you can cut power at once", wrong: ["Set Ki high so it settles", "Remove the joint limits", "Test with the largest step"], why: "A wrong gain shakes or runs away; limits and a quick stop keep that from doing damage." },
  ],
} satisfies LessonQuiz;
