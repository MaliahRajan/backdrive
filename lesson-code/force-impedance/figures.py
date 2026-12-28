import sys
from importlib import import_module
from math import cos, radians, sin
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig, Plot

spring = import_module("01_spring")
t = import_module("02_touch")


def zigzag(f, x, y1, y2, cls="line", turns=6, wide=14):
    pts = [(x, y1)]
    for i in range(1, turns * 2):
        pts.append((x + (wide if i % 2 else -wide), y1 + (y2 - y1) * i / (turns * 2)))
    pts.append((x, y2))
    f.path(pts, cls)


# Walk: a virtual spring between a target and the hand.
for i, (hand, target, words) in enumerate([(100, 100, "hand on the target: no force"),
                                          (100, 180, "target below the hand: the spring pushes down"),
                                          (130, 220, "a table stops the hand: the force is what the stretch asks for")], 1):
    f = Fig(640, 280)
    f.line(200, target, 440, target, "line dash")
    f.text(450, target + 4, "target", "dim", "start")
    f.circle(320, hand, 16, "soft")
    f.text(295, hand - 18, "hand", "", "end")
    if i > 1:
        zigzag(f, 320, hand + 16, target, "accent")
        f.arrow(260, hand, 260, hand + 60, "second")
        f.text(250, hand + 30, "force", "t-second", "end")
    if i == 3:
        f.line(200, hand + 18, 440, hand + 18, "line")
        f.text(190, hand + 22, "table", "dim", "end")
    f.text(320, 262, words, "dim")
    f.save(f"force-impedance/spring-{i}")

# Force against arm stiffness for three table heights.
p = Plot((0, 4000), (0, 60), "arm stiffness (N/m)", "force (N)", xticks=4, yticks=4)
for rise, cls in [(0.005, "second"), (0.0, "accent"), (-0.005, "line dash")]:
    p.series([(k, spring.force(k, rise)) for k in range(0, 4001, 100)], cls)
p.label(2600, 42, "table 5 mm high", "t-second", "end")
p.label(3950, 25, "as expected", "t-accent", "end")
p.label(3950, 8, "5 mm low", "dim", "end")
p.save("force-impedance/series")

# Walk: from a hand force to joint torques.
def arm(f):
    s = (220, 235)
    e = (s[0] + 140 * cos(radians(30)), s[1] - 140 * sin(radians(30)))
    h = (e[0], e[1] - 105)
    f.path([s, e, h], "line")
    for x, y in (s, e, h):
        f.circle(x, y, 7)
    return s, e, h


for i, words in enumerate(["the hand is 1 cm from its target in x and in y",
                           "a soft x and a stiff y: the force points mostly upwards",
                           "J transposed turns the force into two joint torques"], 1):
    f = Fig(640, 280)
    s, e, h = arm(f)
    f.circle(h[0] + 35, h[1] - 35, 6, "box")
    f.text(h[0] + 48, h[1] - 31, "target", "dim", "start")
    if i >= 2:
        f.arrow(h[0], h[1], h[0] + 4, h[1] - 60, "second")
        f.text(h[0] - 12, h[1] - 30, "force", "t-second", "end")
    if i == 3:
        f.text(s[0] - 14, s[1] + 4, "shoulder torque", "t-accent", "end")
        f.text(e[0] + 16, e[1] + 4, "elbow torque", "t-accent", "start")
    f.text(320, 268, words, "dim")
    f.save(f"force-impedance/torque-{i}")

# Walk: the admittance loop.
for i, words in enumerate(["a sensor at the wrist measures the force on the hand",
                           "the model works out how a mass on a spring would move",
                           "an ordinary position controller moves the arm there",
                           "the movement changes the force, and round it goes"], 1):
    f = Fig(640, 220)
    boxes = [(20, "force sensor", "at the wrist"), (185, "spring model", "M, D, K"), (350, "position", "controller"), (515, "arm", "and world")]
    for j, (x, a, b) in enumerate(boxes):
        f.box(x, 50, 105, 60, a, b, "soft" if (j == i - 1 or (i == 4 and j == 3)) else "box")
        if j:
            f.arrow(x - 60 + 2, 80, x - 2, 80, "line", 6)
    f.path([(567, 112), (567, 160), (72, 160), (72, 112)], "accent" if i == 4 else "line")
    f.arrow(72, 130, 72, 112, "accent" if i == 4 else "line", 6)
    f.text(320, 205, words, "dim")
    f.save(f"force-impedance/admittance-{i}")

# Force over time, with and without the delay.
p = Plot((0, 2), (0, 50), "time (s)", "force on table (N)", xticks=4, yticks=5)
for delay, cls in [(0, "accent"), (10, "second")]:
    speed = 0.05
    damping_ratio, k = 0.2, 2000
    # rerun the program's steps, keeping the whole record
    from math import sqrt
    d = 2 * damping_ratio * sqrt(k * t.MASS)
    wait = [0.0] * (delay * 10)
    x, v, rec = 0.03, 0.0, []
    for n in range(20000):
        target = max(0.03 - speed * n * t.DT, -0.010)
        wait.append(max(-t.LIMIT, min(t.LIMIT, k * (target - x) - d * v)))
        motor = wait.pop(0)
        into = -x
        table = max(0.0, t.TABLE_K * into - t.TABLE_D * v) if into > 0 else 0.0
        v += (motor + table) / t.MASS * t.DT
        x += v * t.DT
        rec.append(table)
    assert max(rec) == t.touch(k, damping_ratio, 10, delay_ms=delay)[0]
    p.series([(n * t.DT, rec[n]) for n in range(0, 20000, 20)], cls)
p.label(1.05, 47, "10 ms delay: bounces", "t-second")
p.label(1.05, 42, "no delay: settles", "t-accent")
p.save("force-impedance/delay")
