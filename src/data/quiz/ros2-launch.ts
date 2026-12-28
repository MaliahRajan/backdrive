import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A node declares max_speed with the default 0.5. You start it with -p max_speed:=1. What happens?", right: "It fails to start with a parameter type error", wrong: ["It runs with a speed of 1.0", "It ignores the value and runs at 0.5", "It runs at 1 and prints nothing"], why: "1 is a whole number and the parameter is a decimal number. Write 1.0." },
    { q: "A launch file cannot be found by ros2 launch, though it is in the package's launch folder and you have built. What is the likeliest cause?", right: "setup.py does not list the launch folder to be installed", wrong: ["The nodes are not running yet", "The file has too many nodes", "No YAML file is present"], why: "Only installed files are found." },
    { q: "A node in namespace left publishes the name scan, written without a slash. What is the topic?", right: "/left/scan", wrong: ["/scan", "/scan/left", "/left"], why: "A relative name gets the namespace as a prefix." },
  ],
  check: [
    { q: "A parameter file sets spead instead of speed. What does the node do?", right: "Uses its default speed, with no error", wrong: ["Refuses to start", "Uses the value anyway", "Asks you to correct the name"], why: "A value for an undeclared name is not read." },
    { q: "One node in a launch crashes. What happens by default?", right: "The others keep running", wrong: ["All stop at once", "The crashed node is restarted for ever", "The launch file is rebuilt"], why: "Restarting or stopping the rest must be asked for." },
    { q: "Which command shows the value a running node is using?", right: "ros2 param get /driver stop_distance", wrong: ["ros2 topic echo /driver", "ros2 interface show stop_distance", "colcon build"], why: "param get asks the node itself." },
  ],
} satisfies LessonQuiz;
