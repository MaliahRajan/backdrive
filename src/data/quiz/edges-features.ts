import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A row reads 180, 180, 180, 60, 60, 60. What is true of the Sobel result across, at the step?", right: "It is negative", wrong: ["It is zero", "It is positive", "It equals the grey value 120"], why: "Right minus left is below zero where brightness falls." },
    { q: "A window looks the same after moving it sideways, but changes when moved up or down. What is it on?", right: "A horizontal edge", wrong: ["A corner", "A flat area", "A vertical edge"], why: "Moving along an edge changes nothing, so the edge runs sideways." },
    { q: "Why does matching fail on a floor of identical tiles?", right: "Many places have nearly the same descriptor", wrong: ["Tiles have no corners", "ORB cannot read grey pictures", "The descriptors are too long"], why: "The closest descriptor is often a different corner that looks the same." },
  ],
  check: [
    { q: "Why blur before looking for edges?", right: "Differencing neighbours makes noise stand out", wrong: ["It makes edges thinner", "Sobel filters only accept blurred pictures", "It adds contrast"], why: "A blur averages noise away before differences are taken." },
    { q: "Which pixels does the Canny detector treat as surely edges?", right: "Those above the high threshold", wrong: ["Those below the low threshold", "Every pixel between the two", "Those brighter than the average"], why: "Weaker pixels are kept only if they join a sure one." },
    { q: "How are two ORB descriptors compared?", right: "By counting the yes and no answers that differ", wrong: ["By the distance in pixels between the points", "By the colour at the two points", "By the size of the pictures"], why: "The fewer the differences, the more alike the two places look." },
  ],
} satisfies LessonQuiz;
