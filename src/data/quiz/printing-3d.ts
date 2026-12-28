import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A 12 mm tall part is printed with 0.2 mm layers. How many layers are there?", right: "60", wrong: ["24", "120", "600"], why: "12 / 0.2 = 60." },
    { q: "A hook will be pulled along its length. How should its length lie on the bed?", right: "Flat, so the printed lines can run along the pull", wrong: ["Upright, so each layer is as small as possible", "Upright, so it needs a brim to hold it down", "Whichever way takes the least time to print"], why: "Flat, the pull is carried along the lines and not across the joins between layers." },
    { q: "A flat part is bent downwards. Why do thicker top and bottom layers help more than the same plastic spread as infill?", right: "They put material far from the middle of the section", wrong: ["They are printed at a hotter temperature than infill", "They turn the layers so that they cross the part", "They make each layer of the part thicker than before"], why: "Stress in bending is largest at the faces, and material there adds the most to stiffness and strength." },
  ],
  check: [
    { q: "What does a slicer do?", right: "Turns a model into layers and printer movements", wrong: ["Draws the parametric model you design", "Cuts the finished print off the bed", "Measures the strength of the finished part"], why: "It sits between CAD and the printer." },
    { q: "What does it mean that a print is anisotropic?", right: "Its strength depends on the direction of the load", wrong: ["Its size changes as the room gets warmer", "Its walls are thinner on one side than another", "It is weaker the longer it is left on the bed"], why: "Along the printed lines it is stronger than across them." },
    { q: "A printer's temperature keeps climbing when nothing asked it to heat. What should you do?", right: "Remove power from the printer", wrong: ["Wait to see where the reading settles", "Lower the bed and carry on printing", "Turn up the cooling fan and watch it"], why: "A heater out of control is a fire hazard. Cut the power and find the fault." },
  ],
} satisfies LessonQuiz;
