import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A loop has a period of 5 milliseconds. What is its rate?", right: "200 Hz", wrong: ["5 Hz", "20 Hz", "500 Hz"], why: "One divided by 0.005 seconds is 200." },
    { q: "A robot moves at 60 cm/s and reads at 20 Hz. How far does it go between readings?", right: "3 cm", wrong: ["12 cm", "20 cm", "1200 cm"], why: "The period is 0.05 s, and 60 × 0.05 = 3." },
    { q: "Why give slow camera work its own loop?", right: "So that the quick jobs are not made to wait for it", wrong: ["So that the camera sees further", "So that the motors use less power", "So that the program is shorter"], why: "In one loop the slowest job sets the pace for all of them." },
  ],
  check: [
    { q: "What does waiting for the next tick achieve?", right: "The loop runs at a steady, predictable pace", wrong: ["The sensor becomes more accurate", "The robot moves faster", "The battery charges"], why: "Without a fixed beat the period would vary with whatever else the computer is doing." },
    { q: "A robot reads every 0.1 s but acts on each reading 0.4 s later. At 50 cm/s, how much does the 0.4 s delay alone cost?", right: "20 cm", wrong: ["5 cm", "4 cm", "0 cm, because it reads often"], why: "Speed times delay: 50 × 0.4 = 20." },
    { q: "You must double a robot's speed and stop just as accurately. What has to happen to the reading period and the latency?", right: "Both roughly halve", wrong: ["Both roughly double", "Only the period matters", "Nothing"], why: "The unseen distance is speed times time, so doubled speed needs halved time." },
  ],
} satisfies LessonQuiz;
