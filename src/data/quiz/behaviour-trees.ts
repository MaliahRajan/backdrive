import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "An action has started to drive and is not there yet. What does it answer to a tick?", right: "Running", wrong: ["Success", "Failure", "Nothing until it arrives"], why: "It does a little and reports that it is still going, so the tree can carry on." },
    { q: "A fallback's children answer: failure, running, and a third not yet ticked. What does the fallback answer?", right: "Running", wrong: ["Failure", "Success", "Nothing until the third child is ticked"], why: "A fallback goes on past failures and stops at the first child that does not fail." },
    { q: "A top node with memory has a battery check before a long drive. The battery drops during the drive. What happens?", right: "The drive goes on, because the check is not ticked again", wrong: ["The drive is halted at once", "The check interrupts on the next tick", "The tree answers success"], why: "A node with memory resumes at the running child." },
  ],
  check: [
    { q: "When does a sequence succeed?", right: "When all of its children succeed", wrong: ["When any one child succeeds", "When its first child is running", "When its last child fails"], why: "It goes on only after success and stops at anything else." },
    { q: "Where should a safety condition go in a reactive fallback or sequence?", right: "Before the work it must be able to interrupt", wrong: ["After the last action", "Inside the action that moves", "Order makes no difference"], why: "An earlier child can interrupt a later one." },
    { q: "Why do trees limit the number of recovery attempts?", right: "A recovery that cures nothing would otherwise repeat for ever", wrong: ["A tree can only be ticked a few times", "Conditions wear out", "Recovery nodes cannot answer failure"], why: "After the limit, the failure passes up so something else can be done." },
  ],
} satisfies LessonQuiz;
