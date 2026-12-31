import math, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

def load(name, stop):
    ns = {}
    exec((Path(__file__).parent / name).read_text().split(stop)[0], ns)
    return ns

reuse = load("02_reuse.py", 'print(f"old policy')

def normal(a, mean, spread):
    return math.exp(-0.5 * ((a - mean) / spread) ** 2) / (spread * math.sqrt(2 * math.pi))

# Figure: what reusing a batch does (batch 1)
f = Plot((-4, 8), (0, 1.2), "action", "height", xticks=6, yticks=3)
f.series([(a / 20, reuse["reward"](a / 20)) for a in range(-80, 161)], "second")
f.series([(a / 20, normal(a / 20, 0, 1)) for a in range(-80, 161)], "line dash")
m, s = reuse["update"](0, 40, 0.3, 1)
f.series([(a / 50, normal(a / 50, m, s)) for a in range(-200, 401)], "accent")
for a in reuse["batch"](1):
    f.circle(f.X(a), f.b - 5, 3, "fill-ink")
f.label(1.9, 0.95, "reward", "t-second")
f.label(-3.8, 0.45, "old policy", "dim")
f.label(4.6, 0.3, "new policy", "t-accent")
f.save("ppo/overshoot")

# Figure: clipped objective of one action
for sign, name in [(1, "good"), (-1, "bad")]:
    pass
f = Fig(640, 260)
for x0, adv, title in [(40, 1, "better than usual (A = +1)"), (360, -1, "worse than usual (A = -1)")]:
    X = lambda r, x0=x0: x0 + r * 100
    Y = lambda v, adv=adv: (190 if adv > 0 else 60) - v * 55
    f.text(x0 + 130, 22, title)
    f.line(x0, Y(0), x0 + 250, Y(0), "axis")
    f.line(X(1), 40, X(1), 210, "line dash")
    pts = []
    for i in range(0, 241):
        r = i / 100
        kept = max(0.8, min(1.2, r))
        pts.append((X(r), Y(min(r * adv, kept * adv))))
    f.path(pts, "accent")
    for r in [0, 1, 2]:
        f.text(X(r), 232, str(r), "dim")
    f.text(x0 + 125, 252, "probability ratio", "dim")
f.save("ppo/objective")

# Walk: ratios
for i, (new_mean, words) in enumerate([
    (0.0, "before any update the two policies are the same"),
    (0.4, "the mean moves towards a good action: its ratio rises above 1"),
    (1.0, "moving further: the ratio passes 1.2, so this action stops pushing"),
], 1):
    f = Plot((-3, 4), (0, 0.5), "action", "how likely", w=640, h=250, xticks=7, yticks=2)
    f.series([(a / 20, normal(a / 20, 0, 1)) for a in range(-60, 81)], "line dash")
    f.series([(a / 20, normal(a / 20, new_mean, 1)) for a in range(-60, 81)], "accent")
    a = 1.2
    f.line(f.X(a), f.b, f.X(a), f.Y(max(normal(a, new_mean, 1), normal(a, 0, 1))), "second")
    ratio = normal(a, new_mean, 1) / normal(a, 0, 1)
    f.label(1.3, 0.45, f"ratio at the tried action: {ratio:.2f}", "t-second")
    f.save(f"ppo/ratio-{i}")

# Walk: advantages backwards
ga = load("03_advantage.py", "for lam in [0.0")
adv = ga["advantages"](0.95)
for i in range(1, 5):
    shown = [1, 2, 3, 5][i - 1]
    f = Fig(640, 210)
    f.text(65, 56, "step", "dim"); f.text(65, 96, "reward", "dim"); f.text(65, 136, "guess V", "dim"); f.text(65, 176, "advantage", "dim")
    for k in range(5):
        x = 125 + k * 100
        f.text(x + 40, 56, str(k + 1), "dim")
        f.box(x, 74, 80, 32, str(ga["rewards"][k]), "")
        f.box(x, 114, 80, 32, f"{ga['values'][k]:g}", "")
        if k >= 5 - shown:
            f.box(x, 154, 80, 32, f"{adv[k]:.2f}", "", "soft" if k == 5 - shown else "box")
    f.text(320, 24, "the critic's guesses, a fall at step 5, and lambda 0.95", "dim")
    f.save(f"ppo/gae-{i}")

# Figure: lambda compared
f = Fig(640, 250)
f.line(60, 40, 620, 40, "axis")
for j, (lam, cls) in enumerate([(0.0, "box"), (0.95, "soft"), (1.0, "fill-accent")]):
    for k, v in enumerate(ga["advantages"](lam)):
        f.rect(90 + k * 110 + j * 24, 40, 20, round(-v * 11, 1), cls, 2)
for k in range(5):
    f.text(125 + k * 110, 28, f"step {k + 1}", "dim")
for j, (label, cls) in enumerate([("lambda 0", "box"), ("lambda 0.95", "soft"), ("lambda 1", "fill-accent")]):
    f.rect(110 + j * 170, 228, 14, 14, cls, 2)
    f.text(132 + j * 170, 240, label, "dim", "start")
f.text(36, 44, "0", "dim"); f.text(36, 220, "-16", "dim")
f.save("ppo/lambda")

# Walk: the loop
items = [("collect", "1000 steps"), ("judge", "advantages"), ("reuse", "10 passes"), ("discard", "the batch")]
for i, words in enumerate(["the current policy gathers fresh experience", "the critic turns rewards into advantages",
                           "policy and critic are updated from the same batch", "the old data no longer matches the policy"], 1):
    f = Fig(640, 120)
    chain(f, 20, items, (i - 1,))
    f.text(320, 108, words, "dim")
    f.save(f"ppo/loop-{i}")

# Figure: results from the program output
lines = (Path(__file__).parent / "04_ppo.py.out").read_text().strip().split("\n")[1:]
f = Fig(640, 240)
labels = ["1 pass, clip 0.2", "10 passes, clip 0.2", "80 passes, no clip", "80 passes, clip 0.2"]
for row, (line, label) in enumerate(zip(lines, labels)):
    scores = [int(v) for v in line.split("[")[1].rstrip("]").split(",")]
    y = 24 + row * 52
    f.text(12, y + 22, label, "", "start")
    for k, v in enumerate(scores):
        x = 190 + k * 86
        f.rect(x, y + 36 - max(v / 600 * 34, 2), 50, round(max(v / 600 * 34, 2), 1), "fill-accent", 2)
        f.text(x + 68, y + 34, str(v), "dim")
f.text(320, 232, "steps up of 600, five seeds in each row", "dim")
f.save("ppo/results")

# The robot of the program: a stick on a motor, to be kept upright.
import math
f = Fig(640, 240)
f.line(170, 200, 470, 200, "axis")
f.line(320, 190, 320, 40, "line dash")
x, y = 320 + 130 * math.sin(0.3), 190 - 130 * math.cos(0.3)
f.line(320, 190, x, y, "accent")
f.circle(320, 190, 14, "box")
f.circle(x, y, 16, "soft")
f.text(x + 26, y + 4, "mass", "", "start")
f.text(344, 186, "motor", "", "start")
f.text(308, 52, "upright", "dim", "end")
f.text(320, 226, "the policy chooses how hard the motor turns", "dim")
f.save("ppo/stick")
