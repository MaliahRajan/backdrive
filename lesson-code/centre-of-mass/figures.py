import sys
from math import atan, cos, degrees, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig

PARTS = [(3.0, 0.0, 40.0), (1.0, -7.5, 16.0), (1.0, 7.5, 16.0), (0.25, -10.0, 2.0), (0.25, 10.0, 2.0)]
S = 4.6   # pixels per centimetre


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 24, s, cls, "start")


def com(parts):
    m = sum(p[0] for p in parts)
    return sum(p[0] * p[1] for p in parts) / m, sum(p[0] * p[2] for p in parts) / m


def biped(f, ox, oy, parts, torso=0.0, up=0.0, lift=False):
    P = lambda x, y: (ox + x * S, oy - y * S)
    f.line(ox - 110, oy, ox + 110, oy, "axis")
    for side in (-1, 1):
        raise_ = 4 if lift and side < 0 else 0
        hip, foot = P(torso + side * 5, 30), P(side * 10, 2 + raise_)
        f.line(*hip, *foot, "line")
        f.rect(foot[0] - 4 * S, foot[1], 8 * S, 2 * S, "soft", 2)
    f.line(*P(torso - 5, 30), *P(torso + 5, 30), "line").line(*P(torso, 30), *P(torso, 40), "line")
    for i, (m, x, y) in enumerate(parts):
        f.circle(*P(x, y), 3 + 4 * m**0.5, "box")
    return P


# Walk 1: weighting each mass.
x, y = com(PARTS)
for step in range(1, 5):
    f = Fig(640, 250)
    P = biped(f, 150, 225, PARTS)
    lines = [("five point masses", "dim"), ("torso 3 kg, legs 1 kg, feet 0.25 kg", "dim")]
    if step >= 2:
        lines.append(("mass x height:", ""))
        lines.append(("3x40 + 2x(1x16) + 2x(0.25x2) = 153", ""))
    if step >= 3:
        lines.append((f"divide by 5.5 kg: {153 / 5.5:.1f} cm", "t-accent"))
    if step >= 4:
        f.circle(*P(x, y), 7, "fill-accent")
        lines.append(("across: left and right cancel, x = 0", "t-accent"))
    notes(f, 310, lines)
    f.save(f"centre-of-mass/sum-{step}")

# Static: the centre of mass of an L shaped bracket lies off the material.
f = Fig(640, 230)
f.rect(120, 40, 30, 150, "box", 0).rect(150, 160, 120, 30, "box", 0)
m1, m2 = 30 * 150, 120 * 30
cx = (m1 * 135 + m2 * 210) / (m1 + m2)
cy = (m1 * 115 + m2 * 175) / (m1 + m2)
f.circle(135, 115, 5, "fill-ink").circle(210, 175, 5, "fill-ink").line(135, 115, 210, 175, "axis").circle(cx, cy, 7, "fill-accent")
notes(f, 330, [("black: centre of each bar", "dim"), ("blue: centre of the whole", "t-accent"), ("it lies in empty space", "")], 80)
f.save("centre-of-mass/bracket")

# Static: support polygons seen from above.
f = Fig(640, 250)
for ox, kind in [(130, "both"), (380, "left")]:
    s = 4.6
    for side in (-1, 1):
        f.rect(ox + (side * 10 - 4) * s, 120 - 7 * s, 8 * s, 14 * s, "box", 3)
    lo, hi = (-14, 14) if kind == "both" else (-14, -6)
    f.rect(ox + lo * s, 120 - 7 * s, (hi - lo) * s, 14 * s, "soft", 0)
    for side in (-1, 1):
        f.rect(ox + (side * 10 - 4) * s, 120 - 7 * s, 8 * s, 14 * s, "line", 3)
    f.text(ox, 210, "both feet down" if kind == "both" else "left foot only")
    f.circle(ox, 120, 6, "fill-accent")
    f.text(ox, 40, "inside: stands" if kind == "both" else "outside: tips", "t-accent")
f.text(500, 110, "dot: point", "dim", "start").text(500, 130, "under the", "dim", "start").text(500, 150, "centre of mass", "dim", "start")
f.text(255, 236, "shaded: support polygon", "dim")
f.save("centre-of-mass/polygon")

# Walk 2: a box tilted until its centre of mass passes the edge.
w, h = 40, 80   # half width and height of the centre of mass, pixels
for step, a in enumerate([0, 15, 26.6, 35], start=1):
    f = Fig(640, 260)
    ex, ey = 220, 220
    t = radians(a)

    def R(u, v):
        return ex + u * cos(t) + v * sin(t), ey + u * sin(t) - v * cos(t)

    f.line(60, ey, 380, ey, "line")
    f.path([R(u, v) for u, v in [(0, 0), (-2 * w, 0), (-2 * w, 2 * h), (0, 2 * h), (0, 0)]], "line")
    cx, cy = R(-w, h)
    f.circle(cx, cy, 7, "fill-accent").line(cx, cy, cx, ey, "second dash").circle(ex, ey, 5, "fill-ink")
    state = "falls back" if a < 26.5 else ("balanced on the edge" if a < 26.7 else "topples over")
    notes(f, 420, [(f"tilted {a:g} degrees", ""), ("limit: arctan(5/10) = 26.6", "dim"), (state, "t-accent")])
    f.save(f"centre-of-mass/tilt-{step}")

# Walk 3: moving the torso over one foot, then lifting the other.
for step, (torso, lift) in enumerate([(0, False), (5, False), (10, False), (10, True)], start=1):
    parts = [(3.0, torso, 40.0), (1.0, (torso - 15) / 2, 16.0), (1.0, (torso + 15) / 2, 16.0), (0.25, -10.0, 6.0 if lift else 2.0), (0.25, 10.0, 2.0)]
    x, y = com(parts)
    f = Fig(640, 250)
    P = biped(f, 170, 220, parts, torso, lift=lift)
    f.line(*P(6, -2.5), *P(14, -2.5), "accent")
    f.line(P(x, y)[0], P(x, y)[1], P(x, 0)[0], P(x, -3)[1], "second dash").circle(*P(x, y), 6, "fill-accent")
    ok = "over the right foot" if 6 <= x <= 14 else "not over the right foot"
    notes(f, 340, [(f"torso moved {torso} cm right", ""), (f"centre of mass at {x:.2f} cm", "t-accent"), (ok, ""), ("left foot lifted: it stands" if lift else "blue bar: right foot", "dim")])
    f.save(f"centre-of-mass/shift-{step}")

# Walk 4: the margin of a point moved across the two feet, seen from above.
for step, (px, py, m) in enumerate([(0, 0, 7), (-9, 0, 5), (-9, 6, 1), (-16, 0, -2)], start=1):
    f = Fig(640, 210)
    ox, oy, s = 200, 105, 7
    f.rect(ox - 14 * s, oy - 7 * s, 28 * s, 14 * s, "soft", 0)
    for side in (-1, 1):
        f.rect(ox + (side * 10 - 4) * s, oy - 7 * s, 8 * s, 14 * s, "line", 3)
    f.circle(ox + px * s, oy - py * s, 6, "fill-accent")
    f.text(ox, 190, "seen from above, front is up", "dim")
    notes(f, 380, [(f"point at ({px}, {py}) cm", ""), (f"margin {m:+d} cm", "t-accent"), ("inside: stands" if m > 0 else "outside: tips", "")], 70)
    f.save(f"centre-of-mass/margin-{step}")
