import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You add a screen that shows the distance. What must change in the distance node?", right: "Nothing", wrong: ["It needs a second publisher named after the screen", "It must be told the screen's node name", "Its message type must change"], why: "A publisher sends to a topic. Any number of subscribers can join." },
    { q: "Messages arrive at 20 Hz and each callback takes 100 ms. Over a long run, what share is handled?", right: "Half", wrong: ["All of them", "A fifth", "One in twenty"], why: "The callback finishes 10 a second and 20 arrive." },
    { q: "A publisher is best effort. Which subscriber receives its messages?", right: "One that asks for best effort", wrong: ["One that asks for reliable", "Any subscriber with a deep enough queue", "One that asks for transient local and reliable"], why: "A subscriber cannot ask for stronger delivery than is offered. Depth does not change that." },
  ],
  check: [
    { q: "Which two things must a publisher and a subscriber share to talk on a topic?", right: "The topic name and the message type", wrong: ["The node name and the package name", "The queue depth and the rate", "The programming language and the computer"], why: "Depths, rates and languages may all differ. QoS must also be compatible." },
    { q: "Which setting lets a late subscriber receive messages sent before it started?", right: "Transient local durability on both sides", wrong: ["Reliable delivery on both sides", "A queue depth of 1000 on the subscriber", "A higher publishing rate"], why: "Only transient local makes the publisher keep messages for latecomers." },
    { q: "Which command measures how often messages arrive?", right: "ros2 topic hz", wrong: ["ros2 topic list", "ros2 interface show", "ros2 node list"], why: "hz subscribes and reports the rate it receives." },
  ],
} satisfies LessonQuiz;
