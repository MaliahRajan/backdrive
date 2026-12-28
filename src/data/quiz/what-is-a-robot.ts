import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A robot moves 5 cm between readings, starts 40 cm from a wall and stops at a reading of 22 cm or less. Where does it stop?", right: "20 cm from the wall", wrong: ["22 cm from the wall", "25 cm from the wall", "It hits the wall"], why: "It reads 40, 35, 30, 25 and 20. The first reading of 22 or less is 20." },
    { q: "What does a motor driver do?", right: "Lets a small signal switch the large current a motor needs", wrong: ["Decides where the robot should go", "Measures how far the wheel has turned", "Stores the robot's energy"], why: "The computer's pins cannot supply motor current, so the driver does the switching." },
    { q: "Which machine leaves the deciding to a person?", right: "A radio-control car", wrong: ["A vacuum robot", "The wall robot in this lesson", "A washing machine running its programme"], why: "You watch the radio-control car and choose each move." },
  ],
  check: [
    { q: "In what order does the loop run?", right: "Sense, think, act", wrong: ["Think, sense, act", "Think, act, sense once", "Sense, act, stop"], why: "Measure, decide, move, and then round again." },
    { q: "A program is correct but the sensor reports the wrong distance. What happens?", right: "The robot acts wrongly, because it decides from the reading", wrong: ["The program corrects the sensor", "The robot behaves as normal", "The motors refuse to run"], why: "The program only knows what the sensor tells it." },
    { q: "Which list names parts that nearly every robot has?", right: "Sensors, computer, actuators, body and power", wrong: ["Wheels, camera and wifi", "Arms, legs and a head", "A screen, a keyboard and a mouse"], why: "Wheels and cameras are particular choices; the five jobs are common to all." },
  ],
} satisfies LessonQuiz;
