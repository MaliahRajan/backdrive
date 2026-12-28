import sys
from math import acos, atan2, cos, degrees, dist, radians, sin, sqrt
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from _view import View

D, A, B = 0.10, 0.17, 0.18
M1, M2 = (-D / 2, 0.0), (D / 2, 0.0)


def elbows(q1, q2):
    return [(m[0] + A * cos(radians(q)), A * sin(radians(q))) for m, q in ((M1, q1), (M2, q2))]


def meet(e1, e2):
    dx, dy = e2[0] - e1[0], e2[1] - e1[1]
    gap = sqrt(dx * dx + dy * dy)
    h = sqrt(max(0.0, B * B - gap * gap / 4)) / gap
    mid = ((e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2)
    return [(mid[0] - s * dy * h, mid[1] + s * dx * h) for s in (1, -1)]


def motors(hand):
    out = []
    for m, side in ((M1, 1), (M2, -1)):
        r = dist(m, hand)
        out.append(degrees(atan2(hand[1], hand[0] - m[0]) + side * acos((A * A + r * r - B * B) / (2 * A * r))))
    return out


def draw(f, q1, q2, hand=None, cls="line"):
    e1, e2 = elbows(q1, q2)
    p = hand or meet(e1, e2)[0]
    f.seg(M1, e1, "accent").seg(M2, e2, "second").seg(e1, p, cls).seg(e2, p, cls)
    for m in (M1, M2):
        f.dot(m, 8, "box")
    f.dot(e1, 5, "box").dot(e2, 5, "box").dot(p, 5)
    return e1, e2, p


def base(ox=250, oy=300, s=900, h=350):
    f = View(ox, oy, s, 640, h)
    f.seg((-0.12, 0), (0.12, 0), "axis")
    return f


# Figure: the parts.
f = base()
e1, e2, p = draw(f, 123.5, 56.5)
f.at(M1, "motor", 0, 28)
f.at(M2, "motor", 0, 28)
f.at(e1, "passive joint", -14, 4, "dim", "end")
f.at(e2, "passive joint", 14, 4, "dim", "start")
f.at(p, "hand (passive)", 0, -16)
f.at((0, 0), "base", 0, 46, "dim")
f.save("parallel-robots/parts")

# Walk 1: closing the loop.
q1, q2 = motors((0.08, 0.22))
e1, e2 = elbows(q1, q2)
low = meet(e1, e2)[1]
for i in range(1, 4):
    f = base(200)
    f.seg(M1, e1, "accent").seg(M2, e2, "second")
    for m in (M1, M2, e1, e2):
        f.dot(m, 6, "box")
    lines = [(f"left motor {q1:.1f} deg", "t-accent"), (f"right motor {q2:.1f} deg", "t-second")]
    if i >= 2:
        f.arc(e1, B, -40, 50, "line dash").arc(e2, B, 105, 215, "line dash")
        lines.append(("circles of radius 0.18 m", "dim"))
    if i >= 3:
        p = meet(e1, e2)[0]
        f.seg(e1, p).seg(e2, p).dot(p, 6).dot(low, 6, "box")
        f.at(p, "A", -18, -10).at(low, "B", 0, 24)
        lines.append(("they cross at A and at B", ""))
    f.notes(430, lines)
    f.save(f"parallel-robots/close-{i}")

# Walk 2: the same push, three places. Numbers from 02_stiffness.py and its method.
for i, (y, five, arm) in enumerate(((0.31, 7.0, 28.3), (0.25, 10.0, 18.2), (0.15, 57.8, 6.2)), 1):
    f = base()
    q1, q2 = motors((0, y))
    draw(f, q1, q2)
    f.notes(400, [(f"hand {y * 100:.0f} cm up", ""), ("5 N push moves it", "dim"), (f"five-bar {five:.0f} mm", "t-accent"), (f"two-link arm {arm:.0f} mm", "")])
    f.save(f"parallel-robots/push-{i}")

# Figure: what each can reach.
f = View(320, 180, 430, 640, 370)
step = 0.016
for i in range(-23, 24):
    for j in range(-23, 24):
        x, y = i * step, j * step
        serial = 0.05 <= sqrt(x * x + y * y) <= 0.35
        both = all(abs(A - B) <= dist(m, (x, y)) <= A + B for m in (M1, M2))
        if both:
            f.dot((x, y), 2.6, "fill-accent")
        elif serial:
            f.dot((x, y), 2.6, "fill-ink")
for m in (M1, M2):
    f.dot(m, 6, "box")
f.text(16, 24, "blue: both can reach", "t-accent", "start")
f.text(16, 44, "black: only the arm", "", "start")
f.save("parallel-robots/reach")

# Walk 3: towards the flat pose.
for i, y in enumerate((0.2, 0.14, 0.1095), 1):
    f = base(250, 270, 900, 320)
    q1, q2 = motors((0, y))
    draw(f, q1, q2)
    bend = 2 * degrees(acos(min(1.0, ((elbows(q1, q2)[1][0] - elbows(q1, q2)[0][0]) / 2) / B)))
    f.notes(440, [(f"hand {y * 100:.1f} cm up", ""), (f"angle from flat: {bend:.0f} deg", "")])
    f.save(f"parallel-robots/flat-{i}")

# Figure: a six-legged platform, drawn at an angle.
from math import pi


def iso(angle, radius, height):
    x, y = radius * cos(radians(angle)), radius * sin(radians(angle))
    return 320 + x + 0.35 * y, height - 0.38 * y


f = View(0, 0, 1, 640, 320)
base_pts = [iso(a, 190, 240) for a in (-15, 15, 105, 135, 225, 255)]
top_pts = [iso(a, 130, 90) for a in (-45, 45, 75, 165, 195, 285)]
for ring in (base_pts, top_pts):
    f.path(ring + ring[:1], "line")
for b, t in zip(base_pts, top_pts):
    f.line(*b, *t, "accent")
    f.circle(*b, 5, "box").circle(*t, 5, "box")
f.text(320, 36, "platform")
f.text(320, 308, "base")
f.text(16, 36, "six legs that change length", "t-accent", "start")
f.save("parallel-robots/stewart")
