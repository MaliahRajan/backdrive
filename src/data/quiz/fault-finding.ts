import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which report is most useful?", right: "I commanded both wheels forwards and only the left one turned", wrong: ["The robot is broken", "Something is wrong with the electronics", "It worked yesterday, so it is haunted"], why: "It states what was expected, what happened and what still works." },
    { q: "A chain has 16 parts, one broken. At most how many tests does halving need?", right: "4", wrong: ["8", "15", "16"], why: "16, 8, 4, 2, 1: four halvings." },
    { q: "You change two things and the fault goes away. What do you know?", right: "Not which change fixed it", wrong: ["Both changes were needed", "The first change fixed it", "The fault can never return"], why: "Only one change at a time ties a result to a cause." },
  ],
  check: [
    { q: "A test in the middle of a chain shows a good signal. Where is the fault?", right: "After the test point", wrong: ["Before the test point", "At the battery", "There is no fault"], why: "A good signal clears everything that produced it." },
    { q: "What should you do before unplugging a motor to swap it?", right: "Cut the power", wrong: ["Command full speed", "Flex the cable", "Restart the program while it is powered"], why: "Unplugging or plugging live circuits can damage parts or hurt you." },
    { q: "A fault used to appear every ten minutes. Which test best shows it is fixed?", right: "Run it as before for several times ten minutes", wrong: ["Run it for one minute", "Look at the wires", "Restart it once"], why: "A test shorter than the usual gap between failures proves very little." },
  ],
} satisfies LessonQuiz;
