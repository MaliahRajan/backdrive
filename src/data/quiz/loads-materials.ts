import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 500 mm wire stretches by 1 mm. What is its strain?", right: "0.002", wrong: ["0.5", "2 mm", "500"], why: "Strain is the change in length divided by the original length: 1 / 500 = 0.002, with no unit." },
    { q: "A part must have a safety factor of 4 in a material that fails at 40 MPa. What is the largest stress you may allow?", right: "10 MPa", wrong: ["4 MPa", "36 MPa", "160 MPa"], why: "Divide the strength by the factor: 40 / 4 = 10 MPa." },
    { q: "You make a beam half as long, with the same section and load. The sag becomes", right: "one eighth of what it was", wrong: ["half of what it was", "a quarter of what it was", "the same as it was"], why: "Sag goes with length cubed, and a half cubed is one eighth." },
  ],
  check: [
    { q: "What does a large Young's modulus tell you about a material?", right: "It takes a large stress to give it a small strain", wrong: ["It takes a very large stress before it breaks", "It stretches a long way before it gives way", "It is heavy for the space that it takes up"], why: "Young's modulus is stress divided by strain. Breaking stress and weight are separate properties." },
    { q: "Where is the stress largest in a cantilever with a weight on its free end?", right: "At the top and bottom faces where it is held", wrong: ["In the middle layer where it is held", "At the top and bottom faces near the weight", "Equally through the whole of the beam"], why: "The weight has its longest reach at the wall, and the faces are furthest from the unstretched middle layer." },
    { q: "Which change to a flat strip cuts its sag the most, using the same amount of material?", right: "Turn it on edge, so that the wider side of its cross-section lies along the load", wrong: ["Keep it flat and move the weight across to one corner", "Make it wider and thinner, keeping the same area", "Swap the two ends of the strip around at the wall"], why: "Depth in the load direction counts cubed." },
  ],
} satisfies LessonQuiz;
