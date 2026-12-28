import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

from _follow import END, START, follow, hand, leader

S = "teleoperation"


def arm(f, q, ox, oy, k, cls="line"):
    from math import cos, radians, sin
    a, b = radians(q[0]), radians(q[0] + q[1])
    e = (ox + k * 20 * cos(a), oy - k * 20 * sin(a))
    h = (e[0] + k * 15 * cos(b), e[1] - k * 15 * sin(b))
    f.path([(ox, oy), e, h], cls)
    for x, y in [(ox, oy), e]:
        f.circle(x, y, 5, "box")
    f.circle(*h, 5, "fill-ink")
    return h


f = Fig(640, 260)
for ox, name, note in [(150, "leader", "a person moves it by hand"), (460, "follower", "motors copy it")]:
    f.line(ox - 90, 210, ox + 130, 210)
    arm(f, (70, -60), ox, 210, 4.4)
    f.text(ox + 20, 232, name)
    f.text(ox + 20, 250, note, "dim")
f.arrow(268, 70, 368, 70)
f.text(318, 58, "joint angles", "t-accent")
f.save(f"{S}/pair")

TITLES = [("read leader", "joint angles"), ("convert", "zero and sign"), ("send", "to follower"), ("record", "one row")]
for i in range(4):
    f = Fig(640, 110)
    chain(f, 20, TITLES, hot=(i,))
    f.text(320, 100, "then wait for the next tick and start again", "dim")
    f.save(f"{S}/loop-{i + 1}")

f = Fig(640, 250)
for x, z, title in [(180, 0, "leader: 0 degrees at tick 2048"), (460, -10, "follower: fitted 10 degrees off")]:
    f.line(x - 110, 150, x + 110, 150, "axis")
    f.circle(x, 150, 6, "box")
    from math import cos, radians, sin
    f.line(x, 150, x + 110 * cos(radians(z)), 150 - 110 * sin(radians(z)), "accent")
    f.text(x, 215, title)
f.text(320, 30, "the same motor reading, two different real angles", "dim")
f.text(180, 236, "reading 2048: straight", "dim")
f.text(460, 236, "reading 2048: bent by 10 degrees", "dim")
f.save(f"{S}/zero")

p = Plot((0, 3), (0, 16), "time in seconds", "cm between the two hands", xticks=6)
from math import dist
from _follow import OFFSET
for delay, cls, ly in [(100, "accent", 3.6), (600, "second", 13)]:
    q, pts = list(START), []
    for i in range(1, 151):
        old = leader((i - round(delay / 20)) * 0.02)
        goal = [old[0], old[1] + 10 + OFFSET]
        for j in range(2):
            q[j] += min(max(goal[j] - q[j], -0.9), 0.9)
        pts.append((i * 0.02, dist(hand(q), hand(leader(i * 0.02)))))
    assert abs(max(v for _, v in pts) - follow(add=10, delay_ms=delay)[1]) < 1e-9
    p.series(pts, cls)
p.label(1.5, 14.6, "600 ms late", "t-second")
p.label(1.9, 4.2, "100 ms late", "t-accent")
p.save(f"{S}/lag")

NOTES = ["The follower is free. Leader and follower agree: nothing pushes.",
         "The leader goes on to 40 degrees. The follower stops at 30.",
         "The difference, 10 degrees, is what makes the servo push."]
for i, (lead, fol) in enumerate([(20, 20), (40, 30), (40, 30)]):
    from math import cos, radians, sin
    f = Fig(640, 240)
    ox, oy = 200, 200
    f.line(ox, oy, ox + 260, oy, "axis")
    f.line(ox, oy, ox + 230 * cos(radians(fol)), oy - 230 * sin(radians(fol)), "line")
    if i:
        f.line(ox, oy, ox + 230 * cos(radians(lead)), oy - 230 * sin(radians(lead)), "accent dash")
        f.text(ox + 230 * cos(radians(lead)) - 10, oy - 230 * sin(radians(lead)) - 8, "leader (the action)", "t-accent", "end")
        a = radians(31.5)
        f.rect(ox + 190 * cos(radians(33)) - 70, oy - 190 * sin(radians(33)) - 40, 60, 26, "soft")
        f.text(ox + 190 * cos(radians(33)) - 40, oy - 190 * sin(radians(33)) - 22, "shelf")
    f.text(ox + 240 * cos(radians(fol)) + 6, oy - 230 * sin(radians(fol)) + 14, "follower (the observation)", "", "start")
    f.circle(ox, oy, 7, "box")
    if i == 2:
        f.text(320, 228, "torque = 0.05 N m per degree x 10 degrees = 0.50 N m", "t-accent")
    f.save(f"{S}/push-{i + 1}")

for i, hot in enumerate([0, 1, 2, 3]):
    f = Fig(640, 120)
    chain(f, 24, [("reset", "place the box"), ("start", "arm at home"), ("do it", "one smooth try"), ("keep?", "or record again")], hot=(hot,))
    f.text(320, 108, "one episode", "dim")
    f.save(f"{S}/episode-{i + 1}")
