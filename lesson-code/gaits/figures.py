import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import importlib

from svg import Fig, Plot
from _gait import LEGS, TROT, WALK, down, foot, hull, margin


def notes(f, x, lines, y=60, gap=24):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * gap, s, cls, "start")


# Walk 1: one leg through its cycle, seen from the side.
for step, (p, x, lift, title, sub) in enumerate([
        (0.0, 4, 0, "touchdown: stance starts", "the foot is ahead"),
        (0.4, 0, 0, "mid stance", "the body passes over"),
        (0.8, -4, 0, "lift off: swing starts", "the foot is behind"),
        (0.9, 0, 3, "mid swing", "the foot returns, raised")], start=1):
    f = Fig(640, 230)
    S = 14
    hip = (170, 45)
    end = (170 + x * S, 190 - lift * S)
    f.line(40, 190, 320, 190, "axis")
    f.rect(120, 25, 100, 20, "box", 4)
    knee = ((hip[0] + end[0]) / 2 - 30, (hip[1] + end[1]) / 2)
    f.line(*hip, *knee, "line").line(*knee, *end, "line").circle(*end, 7, "fill-accent")
    if step < 3:
        f.arrow(110, 212, 60, 212, "second")
        f.text(120, 216, "foot slides back under the body", "dim", "start")
    if step == 4:
        f.arrow(100, 120, 150, 120, "second")
    notes(f, 390, [(title, "t-accent"), (sub, ""), (f"phase {p:.1f}", "dim")])
    f.save(f"gaits/leg-{step}")

# Gait diagrams.
f = Fig(640, 320)
for g, (name, off, duty) in enumerate([("walk, 0.75", WALK, 0.75), ("trot, 0.5", TROT, 0.5), ("flying trot, 0.35", TROT, 0.35)]):
    y0 = 18 + g * 100
    f.text(10, y0 + 40, name, "", "start")
    for j, leg in enumerate(LEGS):
        y = y0 + j * 19
        f.text(170, y + 12, leg, "dim", "start")
        f.line(200, y + 8, 600, y + 8, "axis")
        i = 0
        while i < 80:
            if down(leg, (i + 0.5) / 80, off, duty):
                f.rect(200 + i * 5, y + 1, 5, 14, "fill-accent", 0)
            i += 1
f.text(400, 314, "one cycle, left to right; a blue bar means on the floor", "dim")
f.save("gaits/diagram")


def body(f, t, off, duty, ox=200, oy=120, s=7):
    P = lambda x, y: (ox + x * s, oy - y * s)
    stance = [foot(k, t, off, duty) for k in LEGS if down(k, t, off, duty)]
    corners = hull(stance)
    if len(corners) > 2:
        f.path([P(*c) for c in corners + corners[:1]], "line")
    f.rect(ox - 12 * s, oy - 6 * s, 24 * s, 12 * s, "box", 10)
    if len(corners) > 2:
        f.path([P(*c) for c in corners + corners[:1]], "accent")
    for k in LEGS:
        x, y = foot(k, t, off, duty)
        f.circle(*P(x, y), 8, "fill-accent" if down(k, t, off, duty) else "box")
        f.text(P(x, y)[0], P(x, y)[1] + (-16 if y > 0 else 26), k, "dim")
    f.circle(ox, oy, 5, "fill-ink")
    return stance


# Walk 2: the triangle of support in the walk.
for step, t in enumerate([0.12, 0.37, 0.62, 0.87], start=1):
    f = Fig(640, 240)
    stance = body(f, t, WALK, 0.8)
    swing = [k for k in LEGS if not down(k, t, WALK, 0.8)]
    notes(f, 390, [(f"cycle {t:.2f}: {swing[0]} in the air" if swing else f"cycle {t:.2f}: all down", ""),
                   (f"margin {margin(stance):.2f} cm", "t-accent"), ("black dot: centre of mass", "dim"),
                   ("open circle: foot in the air", "dim"), ("forwards is to the right", "dim")])
    f.save(f"gaits/support-{step}")

# Margin over a cycle.
m = importlib.import_module("02_margin")
pl = Plot((0, 1), (-1, 3), "one cycle", "margin (cm)", xticks=4, yticks=4)
pl.hline(0, "line dash")
for off, cls in [(WALK, "accent"), (m.ROUND, "second")]:
    pts = []
    for i in range(400):
        t = (i + 0.5) / 400
        pts.append((t, min(2.0, margin([foot(k, t, off, 0.8) for k in LEGS if down(k, t, off, 0.8)]))))
    pl.series(pts, cls)
pl.text(pl.r - 6, 28, "blue: walk order", "t-accent", "end")
pl.text(pl.r - 6, 46, "orange: round the body", "", "end")
pl.save("gaits/margin")

# Walk 3 and the last figure: footsteps of the point walker.
st = importlib.import_module("03_steps")
from math import cosh, sinh
W, T, L, OFF = st.W, st.STEP, st.LENGTH, st.OFFSET
foot_at, x, v = 0.0, -L / 2, (W * L / 2) * (cosh(W * T) + 1) / sinh(W * T)
feet, ahead = [0.0], []
for n in range(5):
    if n == 2:
        v += 0.05
    x, v = foot_at + (x - foot_at) * cosh(W * T) + v / W * sinh(W * T), (x - foot_at) * W * sinh(W * T) + v * cosh(W * T)
    foot_at = x + v / W - OFF
    feet.append(foot_at)
    ahead.append((x, x + v / W))
for step, (n, title, sub) in enumerate([(0, "steady walking", "step of 10 cm"), (1, "still steady", "step of 10 cm"),
                                        (2, "a push of 0.05 m/s", "a longer step answers"), (3, "after the push", "back to the usual step")], start=1):
    f = Fig(640, 230)
    X = lambda a: 60 + 100 * a * 9
    f.line(20, 170, 600, 170, "axis")
    for i, a in enumerate(feet[: n + 2]):
        f.rect(round(X(a) - 9, 1), 170, 18, 9, "soft" if i < n + 1 else "fill-accent", 2)
    body_x, xi = ahead[n]
    f.line(X(feet[n]), 170, X(body_x), 80, "line").circle(X(body_x), 80, 11, "box")
    f.circle(X(xi), 165, 6, "fill-accent")
    size = 100 * (feet[n + 1] - feet[n])
    f.text(320, 30, f"{title}: this step {size:.1f} cm", "t-accent").text(320, 52, sub, "dim")
    f.text(320, 215, "dot: capture point as the new foot (blue) lands", "dim")
    f.save(f"gaits/place-{step}")

pl = Plot((1, 6), (0, 20), "footfall number", "capture point ahead of new foot (cm)", xticks=5, yticks=4)
pl.hline(100 * OFF, "line dash")
fixed = [(i + 1, 100 * a) for i, a in enumerate(st.walk(2, 0.05, "fixed"))]
rule = [(i + 1, 100 * a) for i, a in enumerate(st.walk(2, 0.05, "capture"))][:6]
fixed = [(n, a) for n, a in fixed if a <= 20] + [(4 + (20 - fixed[2][1]) / (fixed[3][1] - fixed[2][1]), 20)]
pl.series(fixed, "second")
pl.series(rule, "accent")
pl.label(5.9, 3, "placed by the rule", "t-accent", "end")
pl.label(4.3, 16, "fixed 10 cm steps", "", "start")
pl.save("gaits/steps")
