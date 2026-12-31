import math
import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).parent))
from svg import Fig, Plot
from _net import data, forward, loss, start, step

p = Plot((0, 1), (0, 5), "share given to the right class", "loss", yticks=5)
p.series([(i / 200, -math.log(i / 200)) for i in range(2, 201)])
for s in (0.1, 0.5, 0.9):
    p.circle(p.X(s), p.Y(-math.log(s)), 4, "fill-accent")
    p.label(s + 0.02, -math.log(s) + 0.25, f"{-math.log(s):.2f}", "dim")
p.save("training-networks/loss")


# Walk: gradient descent on the one weight of 02_backprop.py.
def one(w):
    return (max(0.0, 2 * w - 0.4) - 1) ** 2


ws = [i / 100 for i in range(121)]
for i in range(1, 5):
    p = Plot((0, 1.2), (0, 1.5), "the weight w", "loss", xticks=6, yticks=3)
    p.series([(w, one(w)) for w in ws], "line")
    w = 0.8
    if i < 4:
        for n in range(i):
            p.circle(p.X(w), p.Y(one(w)), 7 if n == i - 1 else 4, "fill-accent")
            slope = 4 * (2 * w - 1.4)
            w -= 0.1 * slope
        p.label(0.62, 1.0, f"step {i - 1}", "t-accent")
    else:
        p.circle(p.X(0.05), p.Y(one(0.05)), 7, "fill-accent")
        p.label(0.05, 1.2, "flat: slope 0", "t-accent", "middle")
    p.save(f"training-networks/downhill-{i}")

# Walk: forward, then backward, through one neuron (numbers of 02_backprop.py).
for i in range(1, 5):
    f = Fig(640, 170)
    names = [("w x + b", "sum z"), ("ReLU", "output"), ("square the miss", "loss")]
    values = ["1.20", "1.20", "0.040"]
    xs = [70, 280, 490]
    for k, ((op, name), x) in enumerate(zip(names, xs)):
        f.box(x, 45, 130, 56, op, f"{name} = {values[k]}", "soft" if (i == 1 or (i >= 2 and k == 4 - i)) else "box")
        if k:
            f.arrow(x - 76, 73, x - 4, 73, head=6)
    f.text(30, 77, "x = 2", "dim")
    f.arrow(52, 73, 68, 73, head=5)
    if i >= 2:
        f.text(620, 130, "slope of loss by output: 0.40", "t-accent", "end")
    if i >= 3:
        f.text(345, 154, "times 1, because z is positive", "t-second")
    if i >= 4:
        f.text(135, 130, "times x: 0.80 for w", "t-accent")
    f.text(320, 22, "forward: left to right" if i == 1 else "backward: right to left", "dim")
    f.save(f"training-networks/chain-{i}")

f = Fig(640, 190)
steps = [("forward pass", "compute outputs"), ("loss", "how wrong"), ("backward pass", "compute slopes"), ("update", "small step")]
spots = [(60, 20), (400, 20), (400, 110), (60, 110)]
for (t, s), (x, y) in zip(steps, spots):
    f.box(x, y, 180, 56, t, s, "box")
f.arrow(245, 48, 395, 48)
f.arrow(490, 80, 490, 106)
f.arrow(395, 138, 245, 138)
f.arrow(150, 106, 150, 80)
f.text(320, 184, "repeat for many batches", "dim")
f.save("training-networks/loop")

# Loss while training, at two step sizes.
X, y = data(200, seed=11)
p = Plot((0, 600), (0, 1.5), "training steps", "loss", xticks=6, yticks=3)
for rate, cls in ((0.1, "second"), (2.0, "accent")):
    net = start(8)
    pts = []
    for n in range(601):
        pts.append((n, loss(net, X, y)))
        step(net, X, y, rate)
    p.series(pts, cls)
p.label(230, 0.8, "rate 0.1", "t-second")
p.label(60, 0.07, "rate 2", "t-accent")
p.save("training-networks/curves")


def region(f, net, X, y):
    """What the network calls a success (shaded), the true circle (dashed) and the training points."""
    ox, oy, s = 220, 20, 100
    for i in range(40):
        for j in range(40):
            a, b = -0.975 + i * 0.05, -0.975 + j * 0.05
            if forward(net, __import__("numpy").array([[a, b]]))[2][0, 1] > 0.5:
                f.raw(f'<rect class="soft" style="stroke:none" x="{ox + (a + 1) * s - 2.5:.1f}" y="{oy + (1 - b) * s - 2.5:.1f}" width="5" height="5"/>')
    f.raw(f'<rect class="line" x="{ox}" y="{oy}" width="200" height="200"/>')
    f.circle(ox + s, oy + s, round(math.sqrt(0.5) * s, 1), "line dash")
    for (a, b), label in zip(X, y):
        f.circle(ox + (a + 1) * s, oy + (1 - b) * s, 3, "fill-accent" if label else "box")


net = start(8)
done = 0
for i, n in enumerate((0, 50, 100, 200), 1):
    while done < n:
        step(net, X, y, 2.0)
        done += 1
    f = Fig(640, 250)
    region(f, net, X, y)
    f.text(320, 242, f"after {n} steps", "dim")
    f.save(f"training-networks/regions-{i}")

Xn, yn = data(24, seed=5, wrong=0.15)
for i, hidden in enumerate((2, 4, 32), 1):
    net = start(hidden)
    for n in range(2000):
        step(net, Xn, yn, 0.5)
    f = Fig(640, 250)
    region(f, net, Xn, yn)
    f.text(320, 242, f"{hidden} hidden neurons", "dim")
    f.save(f"training-networks/overfit-{i}")

# The gripper and two logged grabs: where the object lay, and whether it worked.
from svg import Fig
f = Fig(640, 260)
f.line(30, 220, 610, 220, "line")
for x, title, ok in [(170, "grab worked", True), (470, "grab missed", False)]:
    f.line(x, 20, x, 90, "line")
    f.line(x - 34, 90, x + 34, 90, "line")
    f.line(x - 34, 90, x - 34, 150, "line")
    f.line(x + 34, 90, x + 34, 150, "line")
    ox = x if ok else x + 62
    f.circle(ox, 120 if ok else 200, 20, "fill-accent" if ok else "soft")
    f.text(x, 248, title, "t-accent" if ok else "dim")
f.text(320, 40, "gripper", "dim")
f.save("training-networks/grabs")
