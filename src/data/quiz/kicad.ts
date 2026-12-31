import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two wires on one sheet both end in a GND power symbol but no line joins them. Are they connected?", right: "Yes: the same net name makes one net", wrong: ["No: only drawn lines connect pins", "Only after the board is routed", "Only after you draw a junction between them"], why: "Power symbols and labels connect by name, which keeps a schematic readable." },
    { q: "Your board arrives and a chip does not fit its pads. What was most likely wrong?", right: "The footprint did not match the package you bought", wrong: ["The schematic symbol was drawn too small", "The ground plane was missing", "The ERC was not run"], why: "Symbols have no physical size. The footprint does, so check it against the datasheet." },
    { q: "DRC reports a 0.12 mm gap where your rule, taken from the factory, says 0.20 mm. What should you do?", right: "Move or reroute a track until the gap meets the rule", wrong: ["Lower the rule until the message disappears", "Ignore it, since the tracks do not touch", "Make both tracks wider"], why: "The rule reflects what the factory can make reliably. A gap below it risks a short." },
  ],
  check: [
    { q: "What does a schematic NOT tell you?", right: "Where each part sits on the board", wrong: ["Which pins connect", "Which parts are used", "The names of the nets"], why: "Position belongs to the layout." },
    { q: "A servo track must now carry twice the current with the same temperature rise. What happens to the needed width?", right: "It more than doubles", wrong: ["It stays the same", "It grows by exactly a half", "It halves"], why: "Width grows faster than the current: 1.5 A needs about 0.53 mm and 3 A about 1.37 mm." },
    { q: "Which of these will DRC miss?", right: "A power track too thin for its current, when no rule was set for it", wrong: ["Two nets whose copper touches", "A connection that has not been routed", "A gap smaller than the minimum clearance"], why: "DRC compares geometry with rules. It does not know currents." },
  ],
} satisfies LessonQuiz;
