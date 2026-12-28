import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A hole must stay 7 mm from the right-hand end of a plate whose length is L. Where is its centre, measured from the left?", right: "L − 7", wrong: ["L / 7", "7", "L + 7"], why: "Measure from the end it belongs to, so it moves with that end." },
    { q: "Four readings of a shaft are 5.98, 5.99, 5.99 and 6.21 mm. What should you do first?", right: "Measure again, turning the shaft and cleaning the jaws", wrong: ["Design for the average, 6.04 mm", "Design for the largest, 6.21 mm", "Round all of them to 6 mm"], why: "One reading far from the others may be dirt, a tilt or a shaft that is not round. Find out which." },
    { q: "A pin is 6 mm and a hole is 5.9 mm. What kind of fit is it?", right: "Interference: the pin must be pressed in", wrong: ["Clearance: the pin turns freely", "Clearance of 0.1 mm", "No fit: the pin can never enter"], why: "The hole is smaller than the pin, so the clearance is negative. It can be pressed, if the material gives." },
  ],
  check: [
    { q: "What makes a sketch fully constrained?", right: "Nothing in it is left free to move", wrong: ["Every line in it is level or upright", "It has been padded into a solid", "All of its sizes are whole numbers"], why: "Constraints and dimensions together remove every freedom. Curves and slanted lines can be fully constrained too." },
    { q: "What does an STL file hold?", right: "A surface made of triangles, without units", wrong: ["The sketches, features and named sizes", "The printer's temperatures and speeds", "An exact solid with its units and history"], why: "It is a mesh only, so keep the CAD file for editing." },
    { q: "Why print a test coupon?", right: "To find the fit your own printer and material give", wrong: ["To warm the printer up before the real part", "To remove the need to measure the pin", "To prove that the CAD model has no errors"], why: "Fits depend on the machine, material and settings, and a coupon is quick." },
  ],
} satisfies LessonQuiz;
