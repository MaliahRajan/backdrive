import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

# Linear: what goes where at 1 A
for i, (hot, words) in enumerate([
    ((0,), "1 A leaves the battery at 11.1 V: 11.10 W"),
    ((1,), "the regulator holds back 6.1 V of it"),
    ((2,), "the computer receives 1 A at 5 V: 5.00 W"),
    ((1,), "the other 6.10 W warms the regulator"),
], 1):
    f = Fig(640, 130)
    chain(f, 16, [("battery", "11.1 V, 1 A"), ("linear regulator", "drops 6.1 V"), ("computer", "5 V, 1 A")], hot, x0=20, width=600)
    f.text(320, 112, words, "dim")
    f.save(f"regulators/linear-{i}")

f = Fig(640, 190)
f.text(20, 26, "1 A out at 5 V: power taken from the battery", "dim", "start")
for y, name, total in [(50, "linear", 11.1), (110, "switching", 5 / 0.85)]:
    f.text(20, y + 22, name, "", "start")
    f.rect(130, y, 5 * 36, 34, "soft", 3); f.text(220, y + 22, "5.00 W used")
    f.rect(310, y, (total - 5) * 36, 34, "box", 3)
    f.text(310 + (total - 5) * 36 + 8, y + 22, f"{total - 5:.2f} W heat", "t-accent", "start")
f.text(130, 176, "bars to scale; switching efficiency of 85% is an example", "dim", "start")
f.save("regulators/heat")

# Switching: four frames
def buck(hot, words):
    f = Fig(640, 170)
    chain(f, 16, [("battery", "11.1 V"), ("switch", "on / off"), ("coil", "evens out"), ("capacitor", "holds"), ("computer", "5 V")], hot)
    f.text(320, 150, words, "dim")
    return f
for i, (hot, words) in enumerate([
    ((1,), "switch on: current from the battery grows in the coil"),
    ((2,), "switch off: the coil keeps current flowing for a while"),
    ((3,), "the capacitor fills the small gaps"),
    ((4,), "the computer sees a nearly steady 5 V"),
], 1):
    buck(hot, words).save(f"regulators/switch-{i}")

p = Plot((6, 12), (0, 100), "input voltage (V)", "efficiency (%)", xticks=6, yticks=4)
p.series([(6 + i / 10, 500 / (6 + i / 10)) for i in range(61)])
p.series([(6, 85), (12, 85)], "second")
p.label(9, 66, "linear: 5 V divided by the input")
p.label(9, 90, "switching, example 85%", "t-second")
p.save("regulators/efficiency")

def out(vin, head):
    return max(0, min(5, vin - head))
p = Plot((5, 9), (2, 6), "input voltage (V)", "output (V)", xticks=4, yticks=4)
p.series([(5 + i / 20, out(5 + i / 20, 2.0)) for i in range(81)])
p.series([(5 + i / 20, out(5 + i / 20, 0.5)) for i in range(81)], "second")
p.label(7.2, 4.4, "needs 2 V spare")
p.label(5.1, 5.35, "needs 0.5 V spare", "t-second")
p.save("regulators/dropout")

f = Fig(640, 210)
f.box(20, 70, 120, 56, "battery", "11.1 V")
f.box(250, 20, 160, 56, "5 V regulator", "for the computer", "soft")
f.box(480, 20, 140, 56, "computer", "up to 2 A")
f.box(250, 130, 160, 56, "motor drivers", "two motors")
f.box(480, 130, 140, 56, "motors", "up to 1.5 A each")
f.path([(140, 88), (195, 88), (195, 48), (250, 48)], "line")
f.path([(140, 108), (195, 108), (195, 158), (250, 158)], "line")
f.arrow(410, 48, 480, 48); f.arrow(410, 158, 480, 158)
f.text(320, 204, "positive wires only; fuse, switch and ground wires left out", "dim")
f.save("regulators/branches")
