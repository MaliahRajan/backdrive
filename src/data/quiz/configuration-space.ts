import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A round robot has a radius of 20 cm. A passage is 55 cm wide. How wide is the free strip for the robot's centre?", right: "15 cm", wrong: ["35 cm", "55 cm", "There is no free strip"], why: "Both walls grow by 20 cm: 55 − 20 − 20 = 15 cm." },
    { q: "On the lesson's grid, which change in radius alters the grown map?", right: "From 25 cm to 30 cm", wrong: ["From 15 cm to 20 cm", "From 20 cm to 25 cm", "From 16 cm to 29 cm"], why: "Possible centre distances jump from 14.1 cm to 30 cm, and a square at exactly 30 cm counts as blocked." },
    { q: "What does one point in the two-link arm's configuration space stand for?", right: "One pose of the whole arm, given by both joint angles", wrong: ["One place on the table that the hand can touch", "One point on one of the links", "One obstacle on the table"], why: "The two axes are the two joint angles, so a point fixes where both links are." },
  ],
  check: [
    { q: "Why can a round driving robot be treated as a point?", right: "Growing each obstacle by the radius accounts for its size", wrong: ["Its size is too small to matter", "The motors keep it away from walls", "Its sensor stops it before any contact"], why: "The centre touches a grown obstacle exactly when the body touches the real one." },
    { q: "A planner grows obstacles by less than the robot's radius. What can happen?", right: "It plans routes on which the body hits things", wrong: ["It refuses every route through a doorway", "It takes the longest route available", "Nothing changes on a grid of any size"], why: "Places that look free to the point are too close for the real body." },
    { q: "Free space is in two separate pieces, with the start in one and the goal in the other. What follows?", right: "There is no collision-free route for this robot on this map", wrong: ["A better search program will find a route", "The robot should drive faster across the gap", "The goal must be moved closer to the start"], why: "A route is an unbroken line through free space, and none joins the two pieces." },
  ],
} satisfies LessonQuiz;
