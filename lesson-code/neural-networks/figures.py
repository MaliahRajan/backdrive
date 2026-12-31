import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot


def relu(z):
    return max(0.0, z)


# Walk: one neuron, a step at a time (the third case of 01_neuron.py).
x, w, b = (0.50, 0.6), (-2.0, 3.0), 0.5
z = w[0] * x[0] + w[1] * x[1] + b
for i in range(1, 5):
    f = Fig(640, 210)
    for row, (name, v) in enumerate([("distance", x[0]), ("speed", x[1])]):
        y = 30 + row * 100
        f.box(20, y, 110, 50, f"{v:g}", name, "soft" if i == 1 else "box")
        f.arrow(132, y + 25, 248, 92 + row * 26)
        f.text(196, 40 + row * 140, f"times {w[row]:g}", "t-accent" if i == 2 else "dim")
    f.box(250, 70, 130, 70, "add up", f"sum {z:.2f}" if i >= 3 else "", "soft" if i in (2, 3) else "box")
    f.text(315, 172, f"bias term {b:g}", "t-accent" if i == 3 else "dim")
    f.line(315, 142, 315, 156, "line")
    f.arrow(382, 105, 438, 105)
    f.box(440, 70, 80, 70, "bend", "ReLU", "soft" if i == 4 else "box")
    f.arrow(522, 105, 558, 105)
    f.box(560, 80, 60, 50, f"{relu(z):.2f}" if i == 4 else "?", "", "box")
    f.save(f"neural-networks/neuron-{i}")

p = Plot((-3, 3), (-3, 3), "the sum going in", "output", xticks=6, yticks=6)
p.series([(-3, -3), (3, 3)], "line dash")
p.series([(-3, 0), (0, 0), (3, 3)])
p.label(1.6, 0.9, "ReLU", "t-accent")
p.label(-2.0, -1.2, "no bend", "dim")
p.save("neural-networks/relu")

# Walk: a layer is one matrix row per neuron, using the numbers of 02_layers.py.
rows = [((1, 1), 0), ((1, 1), -1)]
inp = (1, 0)
for i in range(1, 4):
    f = Fig(640, 190)
    f.text(70, 24, "weights", "dim")
    f.text(188, 24, "inputs", "dim")
    f.text(290, 24, "bias", "dim")
    f.text(420, 24, "sum", "dim")
    f.text(550, 24, "after ReLU", "dim")
    for r, (w, b) in enumerate(rows):
        y = 45 + r * 55
        lit = i == r + 1 or i == 3
        for c in range(2):
            f.box(30 + c * 42, y, 40, 40, f"{w[c]}", "", "soft" if lit else "box")
        f.box(168, y, 40, 40, f"{inp[r]}")
        f.box(270, y, 40, 40, f"{b}", "", "soft" if lit else "box")
        s = w[0] * inp[0] + w[1] * inp[1] + b
        if i > r:
            f.box(390, y, 60, 40, f"{s}")
            f.box(520, y, 60, 40, f"{relu(s):g}", "", "soft")
    f.text(140, 110, "×", "dim")
    f.text(240, 110, "+", "dim")
    f.text(360, 110, "=", "dim")
    f.text(320, 175, ["row 1 belongs to neuron 1", "row 2 belongs to neuron 2", "one matrix product does both rows"][i - 1], "dim")
    f.save(f"neural-networks/layer-{i}")

# The shape of the two layer network.
f = Fig(640, 230)
ins, hid, out = [(110, 70), (110, 170)], [(320, 70), (320, 170)], (530, 120)
for a in ins:
    for h in hid:
        f.line(a[0] + 22, a[1], h[0] - 22, h[1], "line")
for h in hid:
    f.line(h[0] + 22, h[1], out[0] - 22, out[1], "line")
for (x_, y_), t in zip(ins + hid + [out], ["x1", "x2", "h1", "h2", "y"]):
    f.circle(x_, y_, 22, "soft" if t.startswith("h") else "box")
    f.text(x_, y_ + 5, t)
f.text(110, 215, "inputs", "dim")
f.text(320, 215, "hidden layer", "dim")
f.text(530, 215, "output layer", "dim")
f.save("neural-networks/network")

# Walk: what the bend buys. Score against s = x1 + x2.
ss = [i / 50 for i in range(101)]
for i in range(1, 5):
    p = Plot((0, 2), (-0.5, 2), "x1 + x2", "value", xticks=4, yticks=5)
    for s, t in ((0, 0), (1, 1), (2, 0)):
        p.circle(p.X(s), p.Y(t), 6, "fill-accent")
    if i == 2:
        p.series([(0, 0.5), (2, 0.5)], "second")
        p.label(1.4, 0.65, "best straight fit", "t-second")
    if i >= 3:
        p.series([(s, relu(s)) for s in ss], "line")
        p.label(1.55, 1.8, "h1", "dim")
        p.series([(s, relu(s - 1)) for s in ss], "line dash")
        p.label(1.75, 0.55, "h2", "dim")
    if i == 4:
        p.series([(s, relu(s) - 2 * relu(s - 1)) for s in ss], "second")
        p.label(0.62, 1.15, "h1 - 2 h2", "t-second", "end")
    p.save(f"neural-networks/bend-{i}")

import math
scores = [("ball", 2.0), ("cup", 1.0), ("floor", 0.1)]
total = sum(math.exp(s) for _, s in scores)
f = Fig(640, 190)
f.text(150, 24, "score", "dim")
f.text(420, 24, "share after softmax", "dim")
for r, (n, s) in enumerate(scores):
    y = 45 + r * 45
    f.text(40, y + 20, n, "", "start")
    f.box(120, y, 60, 30, f"{s:g}")
    f.arrow(200, y + 15, 260, y + 15)
    share = math.exp(s) / total
    f.rect(280, y, round(share * 280, 1), 30, "soft", 3)
    f.text(280 + share * 280 + 30, y + 20, f"{share:.3f}", "t-accent")
f.save("neural-networks/softmax")

# A robot seen from above, half on a dark line: the job the lab's network has to do.
f = Fig(640, 260)
f.rect(20, 150, 600, 36, "fill-ink", 0)
f.text(600, 210, "dark line", "dim", "end")
f.rect(240, 50, 160, 130, "soft", 16)
f.rect(212, 70, 24, 60, "box", 6)
f.rect(404, 70, 24, 60, "box", 6)
f.text(320, 90, "robot")
f.circle(275, 168, 13, "fill-accent")
f.circle(365, 122, 13, "box")
f.line(365, 135, 365, 150, "line dash")
f.text(190, 130, "sensor 1: on (1)", "t-accent", "end")
f.text(450, 122, "sensor 2: off (0)", "dim", "start")
f.text(320, 30, "exactly one sensor sees the line: steer", "dim")
f.save("neural-networks/sensors")
