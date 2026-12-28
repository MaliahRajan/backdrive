import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Two wires on one sheet both end in a GND power symbol but no line joins them. Are they connected?", right: "Yes: the same net name makes one net", wrong: ["No: only drawn lines connect pins", "Only after the board is routed", "Only after you draw a junction between them"], why: "Power and net labels connect by name, which keeps a schematic readable." },
    { q: "Your board arrives and a chip does not fit its pads. What was most likely wrong?", right: "The footprint did not match the package you bought", wrong: ["The schematic symbol was drawn too small", "The ground plane was missing", "The ERC was not run"], why: "Symbols have no physical size. The footprint does, so check it against the datasheet." },
    { q: "DRC reports a 0.12 mm gap where your rule says 0.20 mm. What should you do?", right: "Move or reroute a trace until the gap meets the rule", wrong: ["Lower the rule until the message disappears", "Ignore it, since the traces do not touch", "Make both traces wider"], why: "The rule reflects what the factory can make reliably. A gap below it risks a short." },
  ],
  check: [
    { q: "What does a schematic NOT tell you?", right: "Where each part sits on the board", wrong: ["Which pins connect", "Which parts are used", "The names of the nets"], why: "Position belongs to the layout." },
    { q: "A servo trace now carries twice the current. Its width should…", right: "Increase", wrong: ["Stay the same", "Decrease", "Depend only on its length"], why: "More current means more heating, so more copper is needed." },
    { q: "Which files do you send to a board factory?", right: "Gerber and drill files", wrong: ["The schematic only", "The footprint library", "A screenshot of the PCB editor"], why: "Gerbers describe each layer; drill files describe the holes." },
  ],
} satisfies LessonQuiz;
