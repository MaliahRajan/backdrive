import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A battery pack is on the bench and you are about to tighten a screw near its terminals. What comes off first?", right: "Your watch and rings, and the battery moves out of the way or has its terminals covered", wrong: ["Your eye protection, to see better", "The insulation from the screwdriver shaft", "Nothing, because 12 V cannot hurt"], why: "Low voltage gives little shock risk, but metal across the terminals can carry a very large current and get very hot." },
    { q: "The board is unpowered. The meter beeps between its power plus and minus, and keeps beeping. What do you do?", right: "Leave it unpowered and find what joins them", wrong: ["Power it to see which part gets warm", "Raise the current limit", "Ignore it: a beep means the board is connected properly"], why: "A lasting beep means a very low resistance across the supply, which usually means a short." },
    { q: "Your meter is still in the mA jack from last time. You touch the probes across a battery to read its voltage. What happens?", right: "The meter shorts the battery, and its fuse should blow", wrong: ["It reads the voltage as usual", "It reads zero and nothing flows", "It reads the battery's resistance"], why: "On a current range the meter is nearly a piece of wire." },
    { q: "Your supply is set to 12 V with a 0.1 A limit. The load is 60 Ω. What does the output do?", right: "Holds 0.1 A and drops to 6 V", wrong: ["Holds 12 V and gives 0.2 A", "Switches to 24 V", "Holds 12 V and gives 0.1 A"], why: "12 V would need 0.2 A, above the limit, so it holds 0.1 A and 0.1 × 60 = 6 V." },
  ],
  check: [
    { q: "Where does the meter go to measure a voltage?", right: "Across the two points, with the circuit left whole", wrong: ["In a gap cut in one wire", "Across the points with the red lead in the 10 A jack", "On one point only"], why: "Voltage is a difference between two points." },
    { q: "A wire beeps end to end when you hold it straight but not when you bend it. What does that suggest?", right: "A break or loose contact that opens when the wire moves", wrong: ["The meter fuse has a fault", "The wire has too little voltage", "A normal property of thin wire"], why: "Continuity should not depend on how the wire is held." },
    { q: "Why set the current limit before connecting a new board?", right: "So a fault draws only a small current instead of all the supply can give", wrong: ["So the board gets a higher voltage", "So resistance can be measured with power on", "So the meter fuse is never needed"], why: "The limit cuts the voltage once the current reaches it. It reduces damage, though it cannot prevent all of it." },
  ],
} satisfies LessonQuiz;
