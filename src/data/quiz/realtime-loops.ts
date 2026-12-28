import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Which of these is the clearest hard deadline?", right: "Cutting motor power before a joint reaches its end stop", wrong: ["Refreshing a battery display", "Uploading yesterday's log", "Updating a map drawn on a laptop for the operator"], why: "A late cut lets the joint hit the stop, and no later result undoes it. The others are merely less useful when late." },
    { q: "A loop has a 10 ms period. Which report shows that it missed a deadline?", right: "Average 3 ms, longest 14 ms", wrong: ["Average 9 ms, longest 9.5 ms", "Average 5 ms, longest 8 ms", "Average 1 ms, longest 2 ms"], why: "Only the longest trip can show a miss, and 14 ms is past the 10 ms period." },
    { q: "Jobs run to the end once started. A 1 ms job falls due every 5 ms and a 12 ms job every 100 ms. What happens?", right: "The short job is sometimes late, although the load is low", wrong: ["Nothing is ever late, because the load is under 100%", "The long job never runs", "The load is over 100%"], why: "The load is 0.2 + 0.12 = 32%, but 12 ms of unbroken work is longer than the 5 ms period." },
  ],
  check: [
    { q: "What does real-time mean?", right: "A result is only right if it is also on time", wrong: ["The program runs as fast as the processor allows", "The program prints the time of day", "Every result arrives within one microsecond"], why: "It is about meeting limits, which may be short or long." },
    { q: "A job needs 4 ms every 20 ms and another 30 ms every 100 ms. What is the utilisation?", right: "50%", wrong: ["34%", "70%", "28%"], why: "4 ÷ 20 = 0.2 and 30 ÷ 100 = 0.3, which add to 0.5." },
    { q: "What does pre-emption allow?", right: "An urgent job to run before a less urgent one has finished", wrong: ["A job to take more than 100% of the processor", "Two jobs to run at once on a single processor", "A deadline to be moved later when a job is slow"], why: "The less urgent job is paused and carries on afterwards. One processor still does one thing at a time." },
  ],
} satisfies LessonQuiz;
