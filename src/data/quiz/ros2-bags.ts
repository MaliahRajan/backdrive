import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You want to test a new line-following node later. What must the recording contain?", right: "The topics the node subscribes to", wrong: ["Only the speed commands it published", "Only the list of node names", "The source code of the node"], why: "A replay can only feed a node with its inputs." },
    { q: "During a replay the driver flickers between driving and stopping, though the recorded readings fall smoothly. What should you check first?", right: "Whether the live sensor node is still publishing", wrong: ["Whether the bag folder has a long name", "Whether the replay rate is exactly 1", "Whether the driver was built with colcon"], why: "Two publishers on one topic give interleaved data." },
    { q: "A topic sends 200 bytes 50 times a second. How much data is that in one hour?", right: "36 MB", wrong: ["600 kB", "10 kB", "360 MB"], why: "200 × 50 = 10,000 bytes a second, times 3600 = 36,000,000 bytes." },
  ],
  check: [
    { q: "Which option makes the player publish the time on /clock?", right: "--clock", wrong: ["--rate", "--loop", "--topics"], why: "Nodes must also have use_sim_time set to true to use it." },
    { q: "Why is it dangerous to replay /cmd_vel on a robot with its motors live?", right: "The motors node treats old commands as new ones and moves", wrong: ["The bag will be erased", "The topic type changes during replay", "Replayed messages are always sent ten times faster"], why: "A replayed message is an ordinary message." },
    { q: "What can a replay not tell you?", right: "What the robot would have sensed after acting differently", wrong: ["What a node outputs for the recorded inputs", "How long the recording lasted", "Which topics were recorded"], why: "The recorded data does not respond to the new code." },
  ],
} satisfies LessonQuiz;
