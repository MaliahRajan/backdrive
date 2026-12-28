import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A joint-angle term is e to the power (−k × error²). What does a larger k do?", right: "Makes the same error cost more of the term", wrong: ["Makes the term larger for the same error", "Changes the joint angles the reference asks for", "Lets the term rise above 1 when the error is small"], why: "A larger k makes the term fall faster as the error grows." },
    { q: "Your robot's legs are longer than the performer's. What should be done first?", right: "Retarget the motion so the robot can reach it", wrong: ["Copy the joint angles unchanged", "Make the foot term less sharp until it passes", "Play the recording at half the speed"], why: "A reachable reference stops the reward asking for the impossible." },
    { q: "Why does the policy need the phase variable?", right: "So it knows which moment of the motion it should be matching", wrong: ["So the servos know their gain", "So the simulator knows the robot's mass", "So the reward can never become zero"], why: "The same sensor readings can call for different moves at different moments." },
  ],
  check: [
    { q: "A follower scores 1.00 on joint angles but its foot is 6 cm off. How can that be?", right: "Its limbs have other lengths, so equal angles give other positions", wrong: ["The angle term is measured in centimetres", "The foot term has a larger weight than the angle term", "The reference has no foot positions"], why: "Forward kinematics depends on the lengths as well as the angles." },
    { q: "What does reference state initialisation give the learner?", right: "Practice at late parts of the motion before mastering early ones", wrong: ["A recording with less noise", "A reward that is never zero", "A way to start the real robot mid-air"], why: "Episodes begin anywhere along the clip." },
    { q: "Why does early termination discourage falling when all terms are zero or more?", right: "A fallen episode gives up all the reward it could still have earned", wrong: ["A fall subtracts the reward already collected", "The simulator adds a large negative term", "The next episode is made shorter as a punishment"], why: "Nothing more is paid after the end." },
  ],
} satisfies LessonQuiz;
