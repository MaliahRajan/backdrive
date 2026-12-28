import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A node must tell another to take one photograph now and say whether it worked. What fits best?", right: "A service", wrong: ["A topic published once", "A topic with transient local durability", "A second node with the same name"], why: "One request, one answer, done quickly. A topic gives the sender no reply." },
    { q: "A goal asks for 3 m at 0.25 m/s and the feedback says 1 m remaining. How long has it been driving, ignoring starting and stopping?", right: "8 seconds", wrong: ["4 seconds", "12 seconds", "2 seconds"], why: "2 m are done, and 2 / 0.25 = 8 s." },
    { q: "Cancel requests are accepted and the server has several threads with a reentrant group, yet the robot never stops early. What is the likely fault?", right: "The driving loop never checks whether a cancel was requested", wrong: ["The action name is too long", "Feedback is being published too often", "The result has not been fetched"], why: "Accepting only changes the status. The loop must notice and stop." },
  ],
  check: [
    { q: "What does an rclpy action server do with a cancel request if you give it no cancel callback?", right: "Refuses it", wrong: ["Accepts it and stops the loop", "Accepts it and aborts the goal", "Restarts the goal from the beginning"], why: "The default cancel callback returns REJECT." },
    { q: "Why can a blocking service call inside a callback wait for ever?", right: "The response can only be handled by the thread that is busy waiting", wrong: ["Services have no responses", "The server must be restarted after each call", "Callbacks may not send anything over the network"], why: "This is a deadlock. Use call_async." },
    { q: "A server stops a goal because something is in the way, without being asked. Which status should it give?", right: "Aborted", wrong: ["Canceled", "Succeeded", "Rejected"], why: "Canceled is for a client's request. Rejected is a refusal before the goal starts." },
  ],
} satisfies LessonQuiz;
