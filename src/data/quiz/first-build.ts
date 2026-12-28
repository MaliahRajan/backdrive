import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "With the arm held straight out and level, you bend the elbow upwards. What happens to the shoulder torque needed to hold it?", right: "It falls, because the level distance of the masses from the shoulder gets smaller", wrong: ["It rises, because the elbow is working", "It is unchanged, because the masses are the same", "It becomes zero whenever the elbow is bent"], why: "Torque from a weight is the weight times its level distance from the joint." },
    { q: "Why set a servo to its middle position before fitting the horn and link?", right: "So that a known reading matches a known pose of the arm", wrong: ["So that the servo is stronger", "So that the two servos can share an ID", "So that it no longer needs position limits"], why: "Without that, the program's zero and the arm's zero can differ by any angle." },
    { q: "A test fails after you connected three new things at once. What is the best next step?", right: "Power off, go back to the last passing set-up and add them one at a time", wrong: ["Raise the current limit", "Replace all three", "Run the full movement to see what it does"], why: "Adding one at a time gives each failure a single likely cause and changes as little as possible." },
    { q: "A move starts and ends in poses that are clear. What else must be checked?", right: "That the poses along the way are also clear of the table and base", wrong: ["Nothing: limits guarantee safety", "Only that the move is fast", "Only the torque at the start"], why: "A pose part way can come closer to the table, the base or an object than either end. Joint limits act on each joint separately and know nothing about objects." },
  ],
  check: [
    { q: "What does the U2D2 adapter supply to the servos?", right: "Data only; the power must come from a supply", wrong: ["5 V power from the USB port", "12 V power", "Both power and data for any number of servos"], why: "ROBOTIS states that the U2D2 does not supply power." },
    { q: "Which joint of this arm limits the payload, and why?", right: "The shoulder, because it holds every part at the longest distances", wrong: ["The elbow, because it is smaller", "Both equally, because the servos are identical", "Neither, because smart servos cannot overload"], why: "The servos are the same, but the shoulder's torque is several times the elbow's." },
    { q: "How has this arm design been checked?", right: "By calculation and simulation only; it has never been built", wrong: ["By building and running it many times", "By the servo maker", "By a load test on a printed prototype"], why: "The page says so plainly: every step is unproven until someone builds it." },
  ],
} satisfies LessonQuiz;
