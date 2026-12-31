import runpy
import sys
import io
import contextlib
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig


def load(name):
    """Run a lesson program quietly and borrow its variables."""
    with contextlib.redirect_stdout(io.StringIO()):
        return runpy.run_path(str(here / name))


a = load("01_attend.py")
names, keys, values, softmax = a["names"], a["keys"], a["values"], a["softmax"]
query = 5.0 * np.array([0.0, 1.0])
dots = keys @ query
shares = softmax(dots)
for i in range(1, 5):
    f = Fig(640, 200)
    for x, head, show in [(60, "key", 1), (220, "distance", 1), (340, "dot with query", 2), (460, "share", 3)]:
        f.text(x, 24, head if i >= show else "", "dim")
    for r, name in enumerate(names):
        y = 36 + r * 40
        f.text(20, y + 20, name, "", "start")
        f.box(70, y, 80, 30, f"({keys[r, 0]:g}, {keys[r, 1]:g})")
        f.box(185, y, 70, 30, f"{values[r]:g}", "", "soft" if i == 4 and r == 1 else "box")
        if i >= 2:
            f.box(305, y, 70, 30, f"{dots[r]:g}", "", "soft" if i == 2 and r == 1 else "box")
        if i >= 3:
            f.rect(410, y, max(1, round(shares[r] * 150, 1)), 30, "soft", 3)
            f.text(422 + shares[r] * 150, y + 20, f"{shares[r]:.3f}", "t-accent", "start")
    last = ["query (0, 5): looking for a cup", "multiply and add, item by item", "softmax turns scores into shares",
            f"weighted average: {shares @ values:.1f} cm"][i - 1]
    f.text(320, 182, last, "t-accent" if i == 4 else "dim")
    f.save(f"transformers/lookup-{i}")

f = Fig(640, 210)
rows = [("4 numbers", 0.52, 0.34), ("64 numbers", 0.88, 0.36), ("1,024 numbers", 0.97, 0.36)]
out = (here / "02_scale.py.out").read_text().split("\n")[1:4]
rows = [(f"{int(l.split()[0]):,} numbers", float(l.split()[2]), float(l.split()[3])) for l in out]
f.text(230, 24, "largest share, not divided", "dim")
f.text(500, 24, "divided by sqrt(d)", "dim")
for r, (label, raw, scaled) in enumerate(rows):
    y = 40 + r * 50
    f.text(20, y + 20, label, "", "start")
    f.rect(140, y, round(raw * 170, 1), 30, "soft", 3)
    f.text(150 + raw * 170, y + 20, f"{raw:.2f}", "", "start")
    f.rect(420, y, round(scaled * 170, 1), 30, "box", 3)
    f.text(430 + scaled * 170, y + 20, f"{scaled:.2f}", "", "start")
f.text(320, 200, "eight items: an equal split would be 0.125 each", "dim")
f.save("transformers/scale")

s = load("03_self.py")
for i, (causal, say) in enumerate([(False, "every item looks at every item"), (True, "later items hidden")], 1):
    A = s["attend"](s["X"], causal)[0]
    f = Fig(640, 250)
    f.text(320, 20, "looked at (column)", "dim")
    f.text(120, 130, "looking (row)", "dim")
    for r in range(4):
        f.text(210, 62 + r * 46, f"item {r + 1}", "dim")
        f.text(262 + r * 62, 40, f"{r + 1}", "dim")
        for c in range(4):
            x, y = 234 + c * 62, 46 + r * 46
            f.rect(x, y, 56, 40, "box", 4)
            f.raw(f'<rect class="fill-accent" x="{x}" y="{y}" width="56" height="40" rx="4" style="opacity:{A[r, c] * 0.45:.2f}"/>')
            f.text(x + 28, y + 25, f"{A[r, c]:.2f}")
    f.text(320, 244, say, "dim")
    f.save(f"transformers/matrix-{i}")

# Walk: the learned matching matrix.
l = load("04_learn.py")
grads = {}
loss, codes = l["loss"], l["codes"]
M = np.zeros((3, 3))
saved = {0: M.copy()}
for step in range(1, 301):
    g = np.zeros_like(M)
    for k in range(9):
        n = np.zeros(9)
        n[k] = 1e-5
        n = n.reshape(3, 3)
        g.flat[k] = (loss(M + n) - loss(M - n)) / 2e-5
    M = M - 10 * g
    if step in (10, 300):
        saved[step] = M.copy()
colours = ["red", "green", "blue"]
for i, step in enumerate((0, 10, 300), 1):
    f = Fig(640, 210)
    f.text(320, 20, "key: colour of the item", "dim")
    f.text(130, 110, "asked for", "dim")
    for r in range(3):
        f.text(222, 68 + r * 42, colours[r], "dim")
        f.text(276 + r * 72, 42, colours[r], "dim")
        for c in range(3):
            v = saved[step][r, c]
            f.box(244 + c * 72, 48 + r * 42, 64, 36, f"{v:.1f}" if abs(v) >= 0.05 else "0.0", "", "soft" if v > 0.5 else "box")
    f.text(320, 200, f"after {step} steps, loss {loss(saved[step]):.4f}", "dim")
    f.save(f"transformers/learn-{i}")

# One transformer block.
f = Fig(640, 190)
parts = [("tokens in", "n rows"), ("self-attention", "mix items"), ("add, scale", "keep input"), ("small network", "each row alone"), ("add, scale", "keep input")]
for i, (t, sub) in enumerate(parts):
    x = 8 + i * 128
    f.box(x, 60, 112, 56, t, sub, "soft" if i in (1, 3) else "box")
    if i:
        f.arrow(x - 14, 88, x - 2, 88, head=5)
f.path([(127, 60), (127, 34), (320, 34), (320, 56)], "line dash")
f.path([(384, 116), (384, 146), (576, 146), (576, 120)], "line dash")
f.text(224, 26, "shortcut", "dim")
f.text(480, 166, "shortcut", "dim")
f.save("transformers/block")

# How the table of scores grows.
f = Fig(640, 200)
for x, n in [(80, 4), (230, 8), (420, 16)]:
    cell = 8
    for r in range(n):
        for c in range(n):
            f.rect(x + c * cell, 20 + r * cell, cell - 1, cell - 1, "soft", 0)
    f.text(x + n * cell / 2, 172, f"{n} tokens: {n * n} scores", "dim")
f.save("transformers/cost")

# The robot's camera and the three things it reports, at their distances from the lab.
from svg import Fig
f = Fig(640, 220)
f.line(20, 170, 620, 170, "line")
f.rect(30, 90, 60, 44, "soft", 8)
f.circle(92, 112, 12, "box")
f.line(60, 134, 60, 170, "line")
f.text(60, 76, "camera", "dim")
X = lambda cm: 90 + cm * 4
f.rect(X(45) - 16, 134, 32, 36, "fill-accent", 4)
f.circle(X(80), 152, 18, "box")
f.rect(X(120) - 26, 118, 52, 52, "soft", 2)
for cm, name in [(45, "cup"), (80, "ball"), (120, "box")]:
    f.text(X(cm), 108, name)
    f.text(X(cm), 196, f"{cm} cm", "dim")
f.save("transformers/things")
