import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "How does robotd know which servo each command on the shared bus is for?", right: "Each servo has its own ID", wrong: ["Each servo has its own wire back to the computer", "The servos take turns in the order they were plugged in", "Each servo runs at a different baud rate"], why: "All fifteen share one serial bus, and the ID in each packet picks the servo." },
    { q: "Why let only one program command the motors?", right: "So safety limits cannot be bypassed", wrong: ["To use more memory", "Because Rust requires it", "So the camera runs faster"], why: "One owner means one place to enforce the rules and no conflicting commands." },
    { q: "Your policy takes 30 ms in a 50 Hz loop. What happens?", right: "It misses the deadline every tick", wrong: ["Nothing, 30 is close to 20", "The loop becomes 100 Hz", "The servos compensate fully"], why: "A tick is 20 ms." },
  ],
  check: [
    { q: "A gamepad sends 'walk forward'. What is that?", right: "An intent", wrong: ["A motor command", "A CRC", "A reward"], why: "robotd decides how to carry it out." },
    { q: "An update makes the control loop crash. What protects you?", right: "Health check and rollback, with recovery services still running", wrong: ["Nothing can", "The gamepad rewrites the code", "The servos store a backup program"], why: "Recovery paths do not depend on the loop." },
    { q: "Where should new walking code run first?", right: "In simulation", wrong: ["On the stairs", "On a table edge", "At full speed on the floor"], why: "Mistakes there cost nothing." },
  ],
} satisfies LessonQuiz;
