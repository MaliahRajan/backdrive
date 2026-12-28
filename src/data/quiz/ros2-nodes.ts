import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The motors stutter and you suspect the driver node. How can you test the driver without the real sensor?", right: "Run a node that sends made-up distances on the same channel", wrong: ["Delete the motors node from the package", "Rename the driver node to distance", "Change the domain ID of the driver only"], why: "The driver only sees the messages, so a stand-in sender is enough." },
    { q: "Where do you run colcon build for the workspace ros2_ws?", right: "In ros2_ws, the folder that contains src", wrong: ["In ros2_ws/src/wall_bot/wall_bot", "In /opt/ros/lyrical", "In ros2_ws/install"], why: "colcon is run from the workspace root and creates build, install and log beside src." },
    { q: "In ros2 run wall_bot driver, what is wall_bot?", right: "The package", wrong: ["The node's name", "The workspace", "The topic"], why: "The form is ros2 run, then the package, then the executable." },
  ],
  check: [
    { q: "What does sourcing a setup file change?", right: "What the current terminal can find", wrong: ["The code inside your package", "Every terminal on the computer at once", "Which nodes are already running"], why: "It sets up one shell. A new one starts afresh." },
    { q: "Which command shows what one node publishes and subscribes to?", right: "ros2 node info /driver", wrong: ["ros2 node list", "ros2 pkg create driver", "colcon build --packages-select driver"], why: "node list gives only names; node info gives one node's connections." },
    { q: "Two nodes on one network never appear in each other's lists. Which setting would cause this?", right: "They have different domain IDs", wrong: ["One is written in Python and one in C++", "They have different node names", "They come from different packages"], why: "Discovery is limited to nodes with the same domain ID." },
  ],
} satisfies LessonQuiz;
