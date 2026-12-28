import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A row reads 180, 180, 180, 60, 60, 60. What is true of the Sobel result across, at the step?", right: "It is negative", wrong: ["It is zero", "It is positive", "It equals the grey value 120"], why: "Right minus left is below zero where brightness falls." },
    { q: "In the Canny detector, when is a pixel between the two thresholds kept?", right: "When it is joined to a pixel above the high threshold, through pixels above the low one", wrong: ["Always", "Never", "When it is brighter than the mean of the picture"], why: "Being connected to a certain edge is what saves a weaker pixel." },
    { q: "A window looks the same after moving it sideways, but changes when moved up or down. What is it on?", right: "A horizontal edge", wrong: ["A corner", "A flat area", "A vertical edge"], why: "Moving along an edge changes nothing, so the edge runs sideways." },
    { q: "Why does matching fail on a floor of identical tiles?", right: "Many places have nearly the same descriptor", wrong: ["Tiles have no corners", "ORB cannot read grey pictures", "The descriptors are too long"], why: "The closest descriptor is often a different corner that looks the same." },
  ],
  check: [
    { q: "Why blur before looking for edges?", right: "Differencing neighbours makes noise stand out", wrong: ["It makes edges thinner", "Sobel filters only accept blurred pictures", "It adds contrast"], why: "A blur averages noise away before differences are taken." },
    { q: "What does non-maximum suppression do?", right: "Thins a band of strong change to a line along its peak", wrong: ["Removes the brightest pixels", "Joins separate edges together", "Chooses the two thresholds"], why: "Only the local peak across the band is kept." },
    { q: "What is the Hamming distance between two ORB descriptors?", right: "The number of bits that differ", wrong: ["The distance in pixels between the two points", "The difference in brightness at the two points", "The angle between the two patches"], why: "ORB descriptors are strings of bits, compared bit by bit." },
  ],
} satisfies LessonQuiz;
