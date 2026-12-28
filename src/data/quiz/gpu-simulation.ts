import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "angles has shape (500,). What does speeds += -9.81 / 0.2 * np.sin(angles) * 0.002 update?", right: "The speed in all 500 worlds", wrong: ["Only the speed in world 0", "One average speed for all worlds", "The angles in all 500 worlds"], why: "The arithmetic acts item by item, and speeds is what is assigned to." },
    { q: "When is a GPU simulator a poor choice?", right: "Stepping one world to control a robot in real time", wrong: ["Collecting millions of training samples", "Testing 4000 rod lengths at once", "Running many copies of one robot"], why: "It is built for throughput; one step has worse latency." },
    { q: "512 worlds each take 100 steps. How many samples is that?", right: "51,200", wrong: ["612", "5,120", "512"], why: "Samples are worlds times steps." },
  ],
  check: [
    { q: "What do the worlds in a batch share?", right: "The model, but each has its own state", wrong: ["One state, but each has its own model", "Their contacts with each other", "One common angle"], why: "The copies never touch; they differ in what is happening in them." },
    { q: "Why is copying results to the CPU every step costly?", right: "Moving data between the two memories takes time at every step", wrong: ["The CPU cannot do arithmetic", "It changes the physics", "It doubles the number of worlds"], why: "The copy adds to every step." },
    { q: "One world in a batch falls over. What happens?", right: "That world is reset by mask and the others carry on", wrong: ["All worlds restart", "The batch stops until you act", "The fallen world keeps its state for ever"], why: "Resets are chosen per world." },
  ],
} satisfies LessonQuiz;
