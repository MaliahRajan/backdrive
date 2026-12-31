import math, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).parent))
from svg import Fig, Plot, chain

NAMES = ["above", "side", "tilted"]

def bars(f, x, y, values, title, hot=None, h=110):
    """Three bars for three chances."""
    f.text(x + 90, y - h - 26, title)
    f.line(x, y, x + 180, y, "axis")
    for i, v in enumerate(values):
        bx = x + 14 + i * 58
        f.rect(bx, round(y - v * h, 1), 38, round(max(v * h, 1), 1), "fill-accent" if i == hot else "soft", 3)
        f.text(bx + 19, y - v * h - 6, f"{v:.2f}", "dim")
        f.text(bx + 19, y + 18, NAMES[i], "dim")

def softmax(h):
    e = [math.exp(x) for x in h]
    return [x / sum(e) for x in e]

# Walk: scores, chances, one draw
for i, (scores, title, hot, words) in enumerate([
    ([0, 0, 0], "no preference yet", None, "three equal scores give three equal chances"),
    ([0, 1, 2], "after some learning", None, "scores 0, 1 and 2"),
    ([0, 1, 2], "roll the dice", 2, "this time the tilted grasp is picked"),
    ([0, 1, 2], "roll again", 1, "next time, perhaps the side grasp"),
], 1):
    f = Fig(640, 210)
    bars(f, 230, 160, softmax(scores), title, hot)
    f.text(320, 204, words, "dim")
    f.save(f"policy-gradients/dice-{i}")

# Figure: the loop of a policy gradient method
f = Fig(640, 120)
chain(f, 24, [("act", "roll the dice"), ("score", "get reward"), ("compare", "with usual"), ("nudge", "the scores")], (3,))
f.text(320, 108, "repeat", "dim")
f.save("policy-gradients/loop")

# Walk: one nudge, computed
p = [1 / 3] * 3
h = [0.0, 0.0, 0.0]
frames = [(p, None, "start: each grasp one chance in three")]
def nudge(h, a, surprise, step=1.0):
    p = softmax(h)
    return [h[i] + step * surprise * ((i == a) - p[i]) for i in range(3)]
h = nudge(h, 2, 0.5)
frames.append((softmax(h), 2, "tilted worked, better than usual (+0.5): it gains"))
h = nudge(h, 0, -0.5)
frames.append((softmax(h), 0, "above failed, worse than usual (-0.5): it loses"))
h = nudge(h, 1, -0.5)
frames.append((softmax(h), 1, "side failed (-0.5): it loses, the others gain"))
for i, (v, hot, words) in enumerate(frames, 1):
    f = Fig(640, 210)
    bars(f, 230, 160, v, f"chances after {i - 1} tries", hot)
    f.text(320, 204, words, "dim")
    f.save(f"policy-gradients/nudge-{i}")

# Figure: the baseline
f = Fig(640, 250)
for x0, title, rewards, base in [(30, "no baseline", [4, 5, 5], 0), (350, "baseline 4.6", [4, 5, 5], 4.6)]:
    f.text(x0 + 130, 22, title)
    zero = 190 if base == 0 else 120
    f.line(x0, zero, x0 + 260, zero, "axis")
    for i, r in enumerate(rewards):
        v = r - base
        hgt = v * (28 if base == 0 else 120)
        f.rect(x0 + 30 + i * 80, round(min(zero, zero - hgt), 1), 40, round(abs(hgt), 1), "soft" if v > 0 else "box", 3)
        f.text(x0 + 50 + i * 80, zero - hgt + (-6 if v > 0 else 16), f"{v:+.1f}", "dim")
        f.text(x0 + 50 + i * 80, 222, ["failed", "worked", "worked"][i], "dim")
f.text(320, 246, "rewards: 4 for a failure, 5 for a success", "dim")
f.save("policy-gradients/baseline")

# Figure: a bell-shaped policy
def normal(a, mean, spread):
    return math.exp(-0.5 * ((a - mean) / spread) ** 2) / (spread * math.sqrt(2 * math.pi))
f = Plot((-1.5, 1.5), (0, 2.5), "action (torque as a share of the motor's limit)", "how likely", xticks=6, yticks=5)
for mean, spread, cls in [(0.3, 0.5, "accent"), (0.3, 0.2, "second")]:
    f.series([(a / 100, normal(a / 100, mean, spread)) for a in range(-150, 151)], cls)
f.label(0.45, 1.9, "spread 0.2", "t-second")
f.label(0.85, 0.55, "spread 0.5", "t-accent")
f.save("policy-gradients/bell")

# Walk: return from each step
rewards = [1, 1, 1, 0]
G, acc = [], 0.0
for r in reversed(rewards):
    acc = r + 0.9 * acc
    G.insert(0, acc)
for i in range(1, 5):
    f = Fig(640, 170)
    f.text(60, 52, "step", "dim"); f.text(60, 92, "reward", "dim"); f.text(60, 132, "return", "dim")
    for k in range(4):
        x = 130 + k * 120
        f.text(x + 45, 52, str(k + 1), "dim")
        f.box(x, 68, 90, 36, str(rewards[k]), "", "box")
        if k >= 4 - i:
            f.box(x, 110, 90, 36, f"{G[k]:.2f}", "", "soft" if k == 4 - i else "box")
    f.text(320, 24, "a four-step episode that ends in a fall, discount 0.9", "dim")
    f.save(f"policy-gradients/togo-{i}")

# Figure: learning curves from the stick program
src = (Path(__file__).parent / "04_stick.py").read_text().split('print("rate')[0]
ns = {}
exec(src, ns)
f = Plot((0, 60), (0, 800), "training rounds (20 episodes each)", "steps up, of 600", xticks=6, yticks=4)
for base, cls in [(True, "accent"), (False, "second")]:
    pts = [(n, ns["steps_up"](ns["train"](2, 3, base, rounds=n))) for n in range(0, 61, 4)]
    f.series(pts, cls)
f.label(30, 540, "with a baseline", "t-accent")
f.label(30, 110, "without", "t-second")
f.save("policy-gradients/curves")

# The three grasps: a two-finger gripper reaching the same cup from three sides.
f = Fig(640, 230)
for x, name, turn in ((110, "from above", 0), (320, "from the side", -90), (530, "tilted", -45)):
    f.path([(x - 24, 130), (x + 24, 130), (x + 18, 180), (x - 18, 180), (x - 24, 130)], "line")
    f.raw(f'<g transform="rotate({turn} {x} 145)">')
    f.path([(x, 45), (x, 85)])
    f.path([(x - 34, 125), (x - 34, 85), (x + 34, 85), (x + 34, 125)])
    f.raw("</g>")
    f.text(x, 210, name)
f.save("policy-gradients/grasps")
