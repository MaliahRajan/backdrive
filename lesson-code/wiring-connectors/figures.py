import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

S = "wiring-connectors"


def diameter(awg):
    return 0.127 * 92 ** ((36 - awg) / 39)


def r_per_m(awg):
    return 1.68e-8 / (math.pi / 4 * (diameter(awg) / 1000) ** 2)


# 1: conductor cross-sections to one scale
f = Fig(640, 210)
for i, awg in enumerate([20, 22, 24, 26, 28, 30]):
    x = 62 + i * 103
    f.circle(x, 90, round(diameter(awg) * 60, 1), "soft")
    f.text(x, 160, f"{awg} AWG")
    f.text(x, 180, f"{diameter(awg):.2f} mm", "dim")
f.text(320, 22, "bare copper, all drawn 120 times life size", "dim")
f.save(f"{S}/gauges")

# 2: the round trip
amps, r = 1.47, r_per_m(26)
f = Fig(640, 250)
f.box(20, 70, 110, 110, "supply", "5.00 V")
f.box(510, 70, 110, 110, "servo", f"{5 - amps * (2 * r + 0.04):.2f} V")
for y in (95, 155):
    f.line(130, y, 510, y)
    for x in (165, 450):
        f.rect(x, y - 9, 26, 18, "soft", 3)
f.arrow(270, 80, 370, 80, "accent")
f.arrow(370, 172, 270, 172, "accent")
f.text(320, 66, f"{amps} A out", "t-accent")
f.text(320, 196, f"{amps} A back", "t-accent")
f.text(320, 116, f"1 m of 26 AWG: {r:.3f} ohm", "dim")
f.text(320, 142, f"1 m of 26 AWG: {r:.3f} ohm", "dim")
f.text(178, 222, "contacts", "dim")
f.text(463, 222, "contacts", "dim")
f.text(320, 240, f"volts lost: {amps} x (2 x {r:.3f} + 4 x 0.01) = {amps * (2 * r + 0.04):.2f} V", "dim")
f.save(f"{S}/round-trip")

# 3: voltage at the servo against length
p = Plot((0, 3), (2, 5), "volts at the servo against length of lead, one way (m), at 1.47 A", "", xticks=6, yticks=6)
for awg, cls, at in [(22, "line", 4.70), (26, "accent", 4.17), (30, "second", 2.80)]:
    p.series([(i / 20, 5 - amps * (2 * i / 20 * r_per_m(awg) + 0.04)) for i in range(61)], cls)
    p.label(2.4, at, f"{awg} AWG", "t-accent" if cls == "accent" else ("t-second" if cls == "second" else ""))
p.hline(3.7)
p.label(0.1, 3.55, "3.7 V, the servo's minimum", "dim")
p.save(f"{S}/drop-plot")

# walk: heat at a poor contact
for i, (title, watts, words) in enumerate([
    ("good contact, 0.01 ohm", 0.09, "a little heat, carried away by the metal"),
    ("poor contact, 0.2 ohm", 1.80, "twenty times the heat, in the same tiny spot"),
    ("the spot warms", 1.80, "the plastic housing around it takes the heat"),
    ("damage", 1.80, "softened housing, discoloured metal, a worse contact"),
], 1):
    f = Fig(640, 190)
    f.line(30, 90, 260, 90); f.line(380, 90, 610, 90)
    f.rect(230, 50, 180, 80, "box")
    f.rect(260, 80, 120, 20, "soft", 3)
    if i > 1:
        for k in range(min(i, 3)):
            f.circle(320, 90, 9 + 11 * k, "line dash")
    if i == 4:
        f.path([(300, 52), (312, 70), (322, 56), (338, 74)], "second")
    f.text(320, 30, title)
    f.text(320, 160, f"{watts:.2f} W at 3 A", "t-accent")
    f.text(320, 182, words, "dim")
    f.save(f"{S}/hot-{i}")

# walk: checking the pin order of a new lead
for i, (title, pairs, words) in enumerate([
    ("check 1: position 1 at end A", [(1, 1)], "beeps at position 1 only: good"),
    ("all three straight through", [(1, 1), (2, 2), (3, 3)], "three beeps where expected, silence elsewhere"),
    ("a lead with one end mirrored", [(1, 3), (2, 2), (3, 1)], "do not power it"),
], 1):
    f = Fig(640, 230)
    f.text(320, 22, title)
    for k, name in enumerate(["GND", "VDD", "DATA"]):
        y = 58 + 46 * k
        for x in (220, 420):
            f.circle(x, y, 11); f.text(x, y + 4, k + 1)
        f.text(194, y + 4, name, "dim", "end")
    for a, b in pairs:
        f.line(231, 12 + 46 * a, 409, 12 + 46 * b, "accent" if a == b else "second")
    f.text(220, 196, "end A", "dim"); f.text(420, 196, "end B", "dim")
    f.text(320, 222, words, "dim")
    f.save(f"{S}/pinout-{i}")


def terminal(f, note):
    """Side view of an open-barrel terminal: contact, conductor crimp, insulation crimp."""
    f.rect(70, 82, 150, 36, "box", 4)           # contact end
    f.line(220, 108, 470, 108)                   # floor of the terminal
    f.text(145, 140, "contact", "dim")
    f.text(282, 140, "conductor crimp", "dim")
    f.text(412, 160, "insulation crimp", "dim")
    f.text(320, 190, note, "dim")


for i, note in enumerate([
    "1. strip just enough bare copper for the conductor crimp",
    "2. lay the wire in the open terminal",
    "3. the die folds the small wings into the copper",
    "4. and the large wings round the insulation",
    "5. look, tug gently, and check the reading",
], 1):
    f = Fig(640, 200)
    terminal(f, note)
    y = 40 if i == 1 else 100
    if i < 3:
        f.rect(255, 74, 55, 34, "soft", 3)       # open wings, behind the wire
    if i < 4:
        f.rect(385, 64, 55, 44, "soft", 3)
    f.line(245, y, 372, y, "second")
    f.rect(372, y - 8, 250, 16, "box", 6)
    if i >= 3:
        f.rect(255, 92, 55, 16, "soft", 3)       # folded wings, on top
        f.line(245, 100, 255, 100, "second"); f.line(310, 100, 372, 100, "second")
    if i >= 4:
        f.rect(385, 89, 55, 19, "soft", 3)
    if i == 1:
        f.text(308, 26, "bare strands", "dim"); f.text(500, 26, "insulation", "dim")
    f.save(f"{S}/crimp-{i}")

f = Fig(640, 280)
for k, (title, ins_start, copper_start, ok) in enumerate([
    ("good: insulation stops between the crimps", 110, 66, True),
    ("bad: insulation inside the conductor crimp", 70, 66, False),
    ("bad: copper too short to fill the crimp", 110, 95, False),
    ("bad: a loose strand escapes the crimp", 110, 66, False),
]):
    x, y = 20 + (k % 2) * 320, 20 + (k // 2) * 130
    f.text(x + 140, y + 12, title, "dim")
    f.line(x + 20, y + 70, x + 260, y + 70)
    f.rect(x + 72, y + 52, 30, 18, "soft", 2)
    f.rect(x + 132, y + 42, 30, 28, "soft", 2)
    f.rect(x + ins_start, y + 56, 260 - ins_start, 12, "box", 3)
    f.line(x + copper_start, y + 62, x + ins_start, y + 62, "second")
    if k == 3:
        f.path([(x + ins_start, y + 62), (x + 90, y + 36), (x + 60, y + 34)], "second")
    f.text(x + 140, y + 100, "keep" if ok else "cut off and redo", "t-accent" if ok else "t-second")
f.save(f"{S}/inspect")

# figure: strain relief
f = Fig(640, 230)
for x0, title, tied in [(20, "no strain relief", False), (340, "tied to the frame", True)]:
    f.text(x0 + 140, 22, title)
    f.rect(x0 + 10, 60, 70, 60, "box"); f.text(x0 + 45, 140, "socket", "dim")
    f.path([(x0 + 80, 90), (x0 + 150, 90), (x0 + 200, 110), (x0 + 250, 165)], "line")
    f.arrow(x0 + 250, 165, x0 + 272, 192, "second")
    f.text(x0 + 236, 202, "pull", "t-second")
    if tied:
        f.rect(x0 + 140, 72, 16, 36, "soft", 4); f.text(x0 + 150, 60, "cable tie", "dim")
        f.text(x0 + 140, 222, "the tie takes the pull", "dim")
    else:
        f.circle(x0 + 82, 90, 14, "line dash")
        f.text(x0 + 140, 222, "the crimps take the pull", "dim")
f.save(f"{S}/strain")
