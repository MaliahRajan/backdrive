import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why must Dijkstra's algorithm not stop as soon as the goal is first seen?", right: "A cheaper way to the goal may still be found", wrong: ["The goal has no neighbours to explore yet", "The priority queue must be empty first", "Costs may be negative on a grid map"], why: "The goal's cost is final only when the goal is taken as the cheapest waiting place." },
    { q: "Three waiting squares have (g, h) of (2, 9), (6, 3) and (8, 2). Which does A* take next?", right: "The one with g 6 and h 3", wrong: ["The one with g 2 and h 9", "The one with g 8 and h 2", "Any of them, as the order does not matter"], why: "The sums are 11, 9 and 10, so 9 comes first." },
    { q: "What can a weight of 3 on the estimate do to the result?", right: "Return a route longer than the shortest", wrong: ["Return a route through blocked squares", "Make the search certain to explore less", "Turn the search into Dijkstra's algorithm"], why: "The weighted estimate can overstate the cost to go, so the promise of a shortest route is lost." },
  ],
  check: [
    { q: "What makes an estimate admissible?", right: "It never exceeds the true cost to the goal", wrong: ["It always equals the true cost to the goal", "It is never smaller than the cost so far", "It is the same for every square"], why: "Being optimistic is enough; being exact is not required." },
    { q: "A* with an estimate of zero everywhere is the same as what?", right: "Dijkstra's algorithm", wrong: ["Newest-first search", "A weighted search with weight 5", "A search that never ends"], why: "Only the cost so far is left to order the squares." },
    { q: "Extra cost is added to squares beside walls. What does A* now return?", right: "The cheapest route, which may not have the fewest steps", wrong: ["The route with the fewest steps, ignoring the charges", "The route furthest from every wall, whatever its length", "No route, because walls now cost too much"], why: "It minimises total cost, so it detours only when the detour is cheaper than the charges." },
  ],
} satisfies LessonQuiz;
