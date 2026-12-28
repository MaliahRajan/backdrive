import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "std::array<int, 3> a{}; The loop writes a[i % 3] = i for i from 0 to 4. What does the array hold?", right: "3, 4, 2", wrong: ["0, 1, 2", "2, 3, 4", "3, 4, 0"], why: "i = 3 overwrites slot 0 and i = 4 overwrites slot 1; slot 2 keeps 2." },
    { q: "Which line will the compiler refuse after constexpr double limit_cm = 30.0;?", right: "limit_cm = 10.0;", wrong: ["double near_cm = limit_cm / 3;", "double gap_cm = limit_cm;", "bool stop = 25.0 <= limit_cm;"], why: "Reading a constant is fine; assigning to it is not." },
    { q: "A std::uint16_t holds 65535 and you add 3. What does it hold?", right: "2", wrong: ["65538", "3", "-3"], why: "One step takes it to 0, then 1, then 2." },
    { q: "A loop with a 20 ms period sleeps until deadlines. Every trip needs 30 ms of work. What happens?", right: "Trips run back to back, 30 ms apart, falling further behind", wrong: ["The work is squeezed into 20 ms", "Every second trip is skipped automatically", "The clock slows down to match"], why: "Each deadline is already past when the work ends, so the sleep returns at once." },
  ],
  check: [
    { q: "Why create storage before a timed loop?", right: "So the loop does not spend an unpredictable time asking for memory", wrong: ["Because arrays cannot be read inside loops", "So the numbers become constant", "Because the compiler forbids vectors in loops"], why: "A request for memory and a copy can happen at a moment you did not choose." },
    { q: "Which clock should measure the time between two trips?", right: "steady_clock, which is never adjusted", wrong: ["The time of day on the wall", "A count of the trips so far", "The time the file was compiled"], why: "An interval needs a clock that only moves forwards at an even rate." },
    { q: "Why end a variable name with a unit, as in speed_cm_s?", right: "A mismatch of units becomes visible to a reader", wrong: ["The compiler converts units from the name", "It makes the number constant", "It prevents overflow"], why: "The compiler ignores the name's meaning; people can check it." },
  ],
} satisfies LessonQuiz;
