import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You are in /home/pi/robot. After cd logs and then cd .. and then cd .., where are you?", right: "/home/pi", wrong: ["/home/pi/robot", "/home", "/home/pi/robot/logs"], why: "Into logs, back up to robot, then up once more to pi." },
    { q: "A line of ls -l begins -rwxr-x---. What may a user who is neither the owner nor in the group do?", right: "Nothing: they may not read, change or run it", wrong: ["Read and run it", "Only read it", "Everything"], why: "The last three characters are all hyphens." },
    { q: "Which prints how many lines of run.log contain ERROR?", right: "grep ERROR run.log | wc -l", wrong: ["wc -l run.log | grep ERROR", "grep ERROR run.log > wc -l", "cat run.log | wc -l ERROR"], why: "Select first, then count what was selected." },
    { q: "Why try kill before kill -9?", right: "The program can catch the first and tidy up, but not the second", wrong: ["kill -9 only works on your own computer", "kill removes the program file and kill -9 does not", "kill -9 needs nine seconds to act"], why: "SIGKILL cannot be caught, so nothing in the program runs to stop the motors." },
  ],
  check: [
    { q: "Which path is absolute?", right: "/home/pi/drive.py", wrong: ["robot/drive.py", "../drive.py", "./drive.py"], why: "Only an absolute path starts with a slash and ignores the current folder." },
    { q: "What does sudo do?", right: "Runs one command with administrator powers", wrong: ["Undoes the last command", "Checks a command for mistakes before running it", "Stops a running program"], why: "It gives no protection at all; it removes some." },
    { q: "After ssh pi@robot.local succeeds, where do your commands run?", right: "On the robot's computer", wrong: ["On your own computer", "On both at once", "Nowhere until you copy the files"], why: "Your keyboard and screen are connected to a shell on the other machine." },
  ],
} satisfies LessonQuiz;
