import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A lead loses 0.6 V at a certain current. You replace it with one half as long, of the same wire, and draw the same current. Ignoring the contacts, what does it lose?", right: "0.3 V", wrong: ["0.6 V", "1.2 V", "0.15 V"], why: "The wire's resistance is proportional to its length, so half the length is half the resistance and half the drop." },
    { q: "The current through one contact is doubled and its resistance stays the same. What happens to the heat made in it?", right: "It becomes four times as large", wrong: ["It doubles", "It stays the same", "It halves"], why: "Power is current squared times resistance, and two squared is four." },
    { q: "You have just made a three-way lead with keyed plugs. What shows that each position reaches the matching position, and no other?", right: "Continuity checks between every position, with the lead unplugged", wrong: ["The plugs fitting their sockets", "The wire colours matching at both ends", "Powering it briefly and watching"], why: "A key sets which way the housing goes in, not which wire is in which hole, and colours prove nothing about where a wire ends up." },
    { q: "A crimp has insulation caught inside the conductor wings. What do you do?", right: "Cut it off and crimp a new terminal", wrong: ["Squeeze it again with pliers", "Run solder over the whole terminal", "Keep it if the meter beeps"], why: "Insulation between copper and terminal makes an unreliable contact. Squashing or soldering does not remove it, and a beep can pass for now and fail later." },
  ],
  check: [
    { q: "Which of these wires has the most resistance per metre?", right: "28 AWG", wrong: ["20 AWG", "22 AWG", "24 AWG"], why: "A bigger AWG number is a thinner wire, and less area means more resistance." },
    { q: "A motor is 2 m from its supply on a two-wire lead. What length of wire carries the current?", right: "4 m", wrong: ["2 m", "1 m", "8 m"], why: "Current goes out along one wire and returns along the other." },
    { q: "What is strain relief for?", right: "To keep pulls and bends away from the electrical joint", wrong: ["To lower the resistance of the wire", "To cool the connector", "To stop the fuse from blowing"], why: "The frame takes the force through a tie or clip, so the crimp or solder joint does not." },
  ],
} satisfies LessonQuiz;
