import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

S = 1000  # pixels per metre


def arm(f, ox, oy, q1, q2, cls="accent"):
    a, b = math.radians(q1), math.radians(q1 + q2)
    e = (ox + S * 0.20 * math.cos(a), oy - S * 0.20 * math.sin(a))
    h = (e[0] + S * 0.15 * math.cos(b), e[1] - S * 0.15 * math.sin(b))
    f.path([(ox, oy), e, h], cls)
    f.circle(ox, oy, 7); f.circle(e[0], e[1], 6); f.circle(h[0], h[1], 5, "fill-accent")
    return e, h


# Walk 1: the tree grows.
names = ["base_link", "upper_arm", "forearm", "hand"]
joints = ["shoulder", "elbow", "wrist"]
for n in range(1, 5):
    f = Fig(640, 130)
    for i in range(n):
        x = 8 + i * 170
        f.box(x, 40, 100, 46, names[i], "link", "soft" if i == n - 1 else "box")
        if i:
            f.arrow(x - 68, 63, x - 2, 63)
            f.text(x - 35, 30, joints[i - 1], "t-accent")
            f.text(x - 35, 110, "fixed" if i == 3 else "revolute", "dim")
    f.save(f"robot-model/tree-{n}")

# Figure: where the origins are measured from.
f = Fig(640, 270)
ox, oy = 90, 160
f.rect(ox, oy - 15, 200, 30, "soft", 4)
f.line(ox, oy, ox + 200, oy, "accent")
f.circle(ox, oy, 8); f.circle(ox + 200, oy, 8)
f.circle(ox + 100, oy, 5, "fill-ink")
f.text(ox, oy + 62, "shoulder frame", ""); f.text(ox, oy + 80, "frame of upper_arm", "dim")
f.text(ox + 200, oy + 62, "elbow frame", ""); f.text(ox + 200, oy + 80, "frame of forearm", "dim")
for x, label, y in [(ox + 100, "shape centre: x 0.10", 100), (ox + 200, "elbow origin: x 0.20", 50)]:
    f.line(ox, y, x, y, "line dash"); f.line(x, y, x, oy - 18, "axis"); f.line(ox, y, ox, oy - 18, "axis")
    f.text((ox + x) / 2, y - 8, label, "t-accent")
f.arrow(420, 160, 480, 160); f.arrow(420, 160, 420, 100)
f.text(492, 164, "x", "dim"); f.text(420, 90, "y", "dim")
f.text(460, 190, "z points at you", "dim")
f.save("robot-model/origins")

# Walk 2: the three descriptions of one link.
for n, (title, note) in enumerate([("visual", "what you see"), ("collision", "what can touch"), ("inertial", "how it resists motion")], 1):
    f = Fig(640, 190)
    if n == 1:
        f.rect(170, 60, 300, 56, "soft", 20); f.circle(200, 88, 10); f.circle(440, 88, 10)
        f.line(240, 74, 400, 74, "axis"); f.line(240, 102, 400, 102, "axis")
    elif n == 2:
        f.rect(170, 60, 300, 56, "box", 0); f.line(170, 60, 470, 116, "axis"); f.line(170, 116, 470, 60, "axis")
    else:
        f.rect(170, 60, 300, 56, "box", 0)
        f.circle(320, 88, 12, "fill-accent"); f.text(320, 46, "centre of mass", "t-accent")
    f.text(320, 150, title); f.text(320, 170, note, "dim")
    f.save(f"robot-model/three-{n}")

# Figure: a box and its sides.
f = Fig(640, 230)
f.path([(150, 90), (430, 90), (430, 140), (150, 140), (150, 90)], "line")
f.path([(150, 90), (195, 55), (475, 55), (430, 90)], "line")
f.path([(475, 55), (475, 105), (430, 140)], "line")
f.text(290, 165, "a = 0.20 m along x")
f.text(140, 119, "c = 0.03 m along z", "", "end")
f.text(490, 85, "b = 0.03 m along y", "", "start")
f.arrow(40, 40, 90, 40); f.text(102, 44, "x", "dim")
f.text(320, 210, "a long thin box: easy to spin about x, hard about y and z", "dim")
f.save("robot-model/box")

# Walk 3: the chain, joint by joint.
q1, q2 = 30, 60
a, b = math.radians(q1), math.radians(q1 + q2)
o = (230, 280)
e = (o[0] + S * 0.20 * math.cos(a), o[1] - S * 0.20 * math.sin(a))
h = (e[0] + S * 0.15 * math.cos(b), e[1] - S * 0.15 * math.sin(b))
notes = ["base_link: the starting point, x 0, y 0",
         "shoulder turns 30 degrees; 0.20 m out is the elbow",
         "elbow turns 60 more: the heading is now 90",
         f"the fixed wrist adds 0.15 m: x {(h[0]-o[0])/S:.3f}, y {(o[1]-h[1])/S:.3f}"]
for n in range(1, 5):
    f = Fig(640, 340)
    f.line(40, o[1], 600, o[1], "axis")
    if n >= 2:
        f.line(*o, *e, "accent")
    if n >= 3:
        f.line(e[0], e[1], e[0] + 90 * math.cos(a), e[1] - 90 * math.sin(a), "line dash")
    if n >= 4:
        f.line(*e, *h, "accent"); f.circle(h[0], h[1], 6, "fill-accent")
    f.circle(o[0], o[1], 7)
    if n >= 2:
        f.circle(e[0], e[1], 6)
    f.text(320, 328, notes[n - 1], "dim")
    f.save(f"robot-model/chain-{n}")

# Figure: who reads the file.
f = Fig(640, 230)
f.box(20, 20, 150, 50, "arm.urdf", "the description")
f.box(240, 90, 180, 56, "robot_state_publisher", "a ROS 2 node", "soft")
f.box(20, 160, 150, 50, "/joint_states", "measured angles")
f.box(480, 90, 140, 56, "transforms", "/tf topics")
f.arrow(170, 45, 250, 90); f.arrow(170, 185, 250, 146); f.arrow(420, 118, 478, 118)
f.save("robot-model/publisher")
