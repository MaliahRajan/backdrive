import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain
from _joint import error, train


def trace(kp, kd, mass=0.5, delay=0):
    """The angle over time, the same sum as error() in _joint.py."""
    angle = speed = torque = 0.0
    sent, out = [], []
    for i in range(300):
        if i % 4 == 0:
            torque = max(-2.0, min(2.0, kp * (1 - angle) - kd * speed + 0.981 * math.sin(angle)))
        sent.append(torque)
        push = sent[i - delay // 5] if i >= delay // 5 else 0.0
        speed += (push - 0.05 * speed - 0.03 * math.tanh(speed / 0.1)
                  - mass * 9.81 * 0.2 * math.sin(angle)) / (mass * 0.04) * 0.005
        angle += speed * 0.005
        out.append((i * 0.005, angle))
    return out


def chart(name, xlim, ylim, xlabel, ylabel, series, legend, xticks=5, yticks=4, target=None):
    p = Plot(xlim, ylim, xlabel, ylabel, h=300, xticks=xticks, yticks=yticks)
    if target is not None:
        p.hline(target)
    for points, cls in series:
        p.series(points, cls)
    p.items = ['<g transform="translate(0,26)">', *p.items, "</g>"]
    p.h += 26
    for i, (words, cls) in enumerate(legend):
        x = 64 + i * 190
        p.line(x, 16, x + 24, 16, cls)
        p.text(x + 30, 20, words, "dim", "start")
    p.save(name)


kp, kd = train([(0.5, 0)])
wide = train([(m, d) for m in (0.4, 0.5, 0.6, 0.7) for d in (0, 10, 20, 30, 40)])
frames = [(0, "no delay"), (20, "20 ms late"), (30, "30 ms late"), (40, "40 ms late")]
for n, (delay, words) in enumerate(frames, 1):
    chart(f"domain-randomisation/worlds-{n}", (0, 1.5), (0, 2), "seconds", "angle, rad",
          [(trace(kp, kd, 0.5, delay), "accent")], [("one-world gains, " + words, "accent")], 5, 4, target=1)

chart("domain-randomisation/compare", (0, 50), (0, 60), "delay, ms", "error, degrees",
      [([(d, error(kp, kd, 0.5, d)) for d in range(0, 51, 5)], "accent"),
       ([(d, error(*wide, 0.5, d)) for d in range(0, 51, 5)], "second")],
      [("one world (blue)", "accent"), ("randomised (orange)", "second")])

steps = [("draw", "a world"), ("run", "the policy"), ("score", "the run"), ("adjust", "the policy")]
for n in range(1, 5):
    f = Fig(640, 110)
    chain(f, 14, steps, (n - 1,))
    f.text(320, 98, "then again, in a new world", "dim")
    f.save(f"domain-randomisation/loop-{n}")

f = Fig(640, 230)
for i, (head, items) in enumerate([("the body", "mass, inertia, friction"), ("the motor", "strength, delay"),
                                   ("the senses", "noise, offset, delay"), ("the world", "ground, pushes")]):
    y = 14 + i * 52
    f.rect(20, y, 180, 40, "soft", 6)
    f.text(110, y + 25, head)
    f.rect(220, y, 400, 40, "box", 6)
    f.text(420, y + 25, items)
f.save("domain-randomisation/what")

recipes = [("trained in one world", train([(0.5, 0)])), ("mass and delay randomised", wide),
           ("far too wide", train([(m, d) for m in (0.2, 0.5, 1.0) for d in (0, 20, 40, 60, 80)]))]
for n, (words, gains) in enumerate(recipes, 1):
    chart(f"domain-randomisation/width-{n}", (0, 1.5), (0, 2), "seconds", "angle, rad",
          [(trace(*gains), "accent"), (trace(*gains, 0.62, 35), "second")],
          [("perfect world (blue)", "accent"), ("stand-in robot (orange)", "second")], target=1)

tests = [(m, d) for m in (0.45, 0.55, 0.65) for d in (5, 15, 25, 35)]
f = Fig(640, 230)
f.text(20, 20, "worst test error over five draws, degrees", "dim", "start")
for i, count in enumerate((1, 3, 10, 30)):
    worst = []
    for seed in range(5):
        draw = random.Random(seed)
        worlds = [(draw.uniform(0.4, 0.7), draw.choice(range(0, 41, 5))) for _ in range(count)]
        gains = train(worlds)
        worst.append(max(error(*gains, m, d) for m, d in tests))
    y = 56 + i * 40
    X = lambda v: 110 + v * 20
    f.text(96, y + 4, f"{count} world" + ("s" if count > 1 else ""), "dim", "end")
    f.line(X(0), y, X(25), y, "axis")
    f.line(X(min(worst)), y, X(max(worst)), y, "accent")
    for v in worst:
        f.circle(X(v), y, 4, "fill-accent")
for v in (0, 5, 10, 15, 20, 25):
    f.text(110 + v * 20, 215, v, "dim")
f.save("domain-randomisation/spread")

# The joint itself: a 0.5 kg mass 0.2 m below a motor, and the 1 radian target.
f = Fig(640, 260)
f.rect(230, 40, 60, 40, "box")
f.text(214, 58, "motor", "dim", "end")
f.line(260, 60, 260, 200, "accent")
f.line(260, 60, 260 + 140 * math.sin(1), 60 + 140 * math.cos(1), "line dash")
f.circle(260, 60, 9, "box")
f.circle(260, 200, 16, "soft")
f.text(236, 204, "0.5 kg", "", "end")
f.text(268, 140, "0.2 m", "dim", "start")
f.text(260, 240, "hanging: angle 0", "dim")
f.text(260 + 140 * math.sin(1) + 12, 60 + 140 * math.cos(1) + 4, "target: 1 radian", "t-accent", "start")
f.save("domain-randomisation/joint")
