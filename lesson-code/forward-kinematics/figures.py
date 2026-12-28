import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View, pose

E, H = pose(30, 60)


def base(ox=130, oy=290, s=800):
    f = View(ox, oy, s)
    f.seg((-0.08, 0), (0.36, 0), "axis")
    return f


# Walk 1: the two angles.
for i in range(1, 5):
    f = base()
    f.arm(30, 60)
    lines = [("two links, two joints", "dim")]
    if i >= 2:
        f.arc((0, 0), 0.05, 0, 30, "accent")
        lines.append(("t1 = 30 deg, from x axis", "t-accent"))
    if i >= 3:
        f.seg(E, (E[0] + 0.08 * cos(radians(30)), E[1] + 0.08 * sin(radians(30))), "line dash")
        f.arc(E, 0.045, 30, 90, "second")
        lines.append(("t2 = 60 deg, from link 1", "t-second"))
    if i >= 4:
        f.seg(E, (E[0] + 0.09, E[1]), "line dash").arc(E, 0.07, 0, 90, "line")
        lines.append(("link 2 points at 30 + 60 = 90", ""))
    f.notes(410, lines)
    f.save(f"forward-kinematics/angles-{i}")

# Walk 2: chaining.
for i in range(1, 4):
    f = base()
    f.dot((0, 0), 6, "box")
    f.vec((0, 0), E, "accent")
    lines = [("elbow = (0.173, 0.100)", "t-accent")]
    if i >= 2:
        f.vec(E, H, "second")
        lines.append(("add link 2: (0.000, 0.150)", "t-second"))
    if i >= 3:
        f.vec((0, 0), H, "line dash").dot(H, 5)
        lines.append(("hand = (0.173, 0.250)", ""))
    f.notes(410, lines)
    f.save(f"forward-kinematics/chain-{i}")

# Walk 3: the reach, as the elbow folds. 600 px per metre.
for i, t2 in enumerate((0, 90, 180), 1):
    f = View(260, 250, 600)
    f.seg((-0.36, 0), (0.36, 0), "axis")
    f.arc((0, 0), 0.35, 0, 180, "line dash")
    if i == 3:
        f.arc((0, 0), 0.05, 0, 180, "line dash")
    e, h = f.arm(45, t2)
    f.vec((0, 0), h, "accent")
    r = [0.35, 0.25, 0.05][i - 1]
    f.notes(490, [(f"t2 = {t2} deg", ""), (f"hand {r:.2f} m away", "t-accent")], 30)
    f.h = 290
    f.save(f"forward-kinematics/reach-{i}")

# Walk 4: a third link.
for i in range(1, 4):
    f = base()
    f.arm(30, 60)
    lines = [("two links, as before", "dim")]
    if i >= 2:
        tip = (H[0] + 0.05, H[1])
        f.seg(H, tip, "accent").dot(tip, 5).dot(H, 5, "box")
        lines += [("third link 0.05 m, t3 = -90", "t-accent"), ("points at 30+60-90 = 0", "")]
    if i >= 3:
        lines.append(("tip = (0.223, 0.250)", "t-accent"))
    f.notes(410, lines)
    f.save(f"forward-kinematics/three-{i}")

# Static: the ring of places the hand can reach, with the table.
f = View(230, 180, 400, 640, 340)
f.arc((0, 0), 0.35, 0, 180, "accent").arc((0, 0), 0.35, 180, 360, "line dash")
f.arc((0, 0), 0.05, 0, 360, "accent")
f.seg((-0.42, 0), (0.42, 0), "line")
f.dot((0, 0), 4)
f.notes(440, [("outer edge 0.35 m", "t-accent"), ("inner edge 0.05 m", "t-accent"), ("line: the table", "dim"), ("dashed: below it", "dim")])
f.save("forward-kinematics/ring")
