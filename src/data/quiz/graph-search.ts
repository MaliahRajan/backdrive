import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In the graph made from a grid with four-way moves, when are two nodes joined by an edge?", right: "When both squares are free and share a side", wrong: ["When both squares are free and touch at a corner only", "When the two squares are in the same row", "When there is any route between the two squares"], why: "An edge is one permitted move, here one square up, right, down or left." },
    { q: "A queue holds A, B, C, with A at the front. Exploring A finds two new squares, D then E. What is the queue now?", right: "B, C, D, E", wrong: ["D, E, B, C", "A, B, C, D, E", "E, D, C, B"], why: "A leaves from the front and the new squares join at the back in the order found." },
    { q: "A search empties its waiting list without meeting the goal. What does that show?", right: "No route exists on this map with these moves", wrong: ["The goal is too far away for the program", "The newest square should have been taken first", "The route is longer than the number of squares"], why: "Every square reachable from the start has been explored, and the goal was not among them." },
  ],
  check: [
    { q: "What is stored for each square in came_from?", right: "The square it was first found from", wrong: ["Its distance in metres to the goal", "The list of all its neighbours", "The next square on the way to the goal"], why: "Following those links backwards from the goal gives the route." },
    { q: "Which promise does breadth-first search keep?", right: "The route has the fewest possible edges", wrong: ["The route has the fewest turns", "The route stays furthest from walls", "The route is the least in metres on any graph"], why: "It explores in order of edge count; edge lengths play no part." },
    { q: "Why does a search refuse to add a square it has found before?", right: "It was already reached in as few steps, and adding it again could loop for ever", wrong: ["The robot may never cross the same square twice", "A dictionary can hold only one square", "The square must be blocked"], why: "In breadth-first order the first discovery is by a shortest way, and repeats would only add work." },
  ],
} satisfies LessonQuiz;
