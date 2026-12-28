import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A machine in IDLE has one rule out of it: start leads to DRIVING. It receives stop, then start. Where is it?", right: "DRIVING", wrong: ["IDLE", "FAULT", "Half way between IDLE and DRIVING"], why: "stop has no rule in IDLE and is ignored; start then moves it to DRIVING." },
    { q: "rules is a dictionary with the single entry (A, go) giving B. What is rules.get((B, go), B)?", right: "B, the fallback value", wrong: ["A", "An error, because the key is missing", "go"], why: "There is no key (B, go), so get returns the second value it was given." },
    { q: "Readings arrive every 0.1 s. Which timeout is sensible for a slow indoor robot?", right: "0.4 s", wrong: ["0.05 s", "30 s", "0 s"], why: "It must exceed the normal gap with some room, yet stop the robot soon after real silence." },
    { q: "Which reset rule is safest after a sensor fault?", right: "FAULT leads to IDLE, and a separate start is needed", wrong: ["FAULT leads straight to DRIVING", "FAULT leads to DRIVING as soon as one reading arrives", "FAULT leads to ARRIVED, then to DRIVING by itself"], why: "Nothing should move until a person has deliberately asked for it." },
  ],
  check: [
    { q: "How many states is a state machine in at one moment?", right: "Exactly one", wrong: ["One for each sensor", "As many as have been visited", "None while an event is being handled"], why: "That is what makes it possible to say what the robot is doing." },
    { q: "What does a timeout detect?", right: "That something expected has not arrived in time", wrong: ["That a reading is larger than the limit", "That two buttons were pressed together", "That the program has a spelling mistake"], why: "It turns silence into an event." },
    { q: "Why can a test list every rule that leads into a moving state?", right: "Because the rules are stored as data that code can go through", wrong: ["Because Python checks state names for you", "Because every state has exactly one way in", "Because a timeout records them"], why: "A dictionary can be looped over like any other." },
  ],
} satisfies LessonQuiz;
