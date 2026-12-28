import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A depth sensor is screwed to the front of the robot. How should its link to base_link be published?", right: "Once, by a static broadcaster", wrong: ["Every time the robot drives a metre", "By the node that reads the wheels, many times a second", "Not at all, because it never moves"], why: "The link never changes, but other nodes can only know it if it is published." },
    { q: "In lookup_transform('base_link', 'camera', ...), what is returned?", right: "The camera's pose as seen from base_link", wrong: ["The body's pose as seen from the camera", "The camera's speed relative to the body", "The pose of both as seen from odom"], why: "The first name is the target, the frame the answer is expressed in." },
    { q: "A robot drives at 1 m/s. You use the latest transform for a picture that is 0.2 s old. Ignoring the small lag, how far out is the placed object?", right: "20 cm", wrong: ["2 cm", "5 cm", "1 m"], why: "1 m/s for 0.2 s is 0.2 m, and straight driving shifts every point by that." },
  ],
  check: [
    { q: "Why can a lookup for the present instant fail even though everything is running?", right: "The newest transform received is slightly older than now", wrong: ["The buffer only stores static transforms", "Frame names change every second", "Lookups are allowed only once per node"], why: "tf2 does not guess beyond its newest sample." },
    { q: "Which time should you usually ask for when placing something seen by a camera?", right: "The timestamp on the picture", wrong: ["The time your node started", "Ten seconds before now", "The time the program was built"], why: "The measurement was true then, with the robot where it was then." },
    { q: "Which command writes a drawing of the whole frame tree to a file?", right: "ros2 run tf2_tools view_frames", wrong: ["ros2 topic hz /tf", "ros2 node list", "ros2 interface show tf2_msgs/msg/TFMessage"], why: "view_frames listens for a while and saves a diagram." },
  ],
} satisfies LessonQuiz;
