import sys
from math import atan2, degrees
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View, pose

E, H = pose(30, 60)
UP = (80.6, -60.1)


def base():
    f = View(130, 290, 800)
    f.seg((-0.08, 0), (0.36, 0), "axis")
    return f


# Walk 1: two circles meet at the two places the elbow can be.
E2, _ = pose(*UP)
for i in range(1, 5):
    f = base()
    f.dot((0, 0), 6, "box").dot(H, 6)
    f.at(H, "target", 12, 4, "dim", "start")
    lines = [("shoulder and target", "dim")]
    if i >= 2:
        f.arc((0, 0), 0.20, 0, 110, "line dash")
        lines.append(("elbow is 0.20 from shoulder", ""))
    if i >= 3:
        f.arc(H, 0.15, 150, 290, "line dash")
        lines.append(("and 0.15 from target", ""))
    if i >= 4:
        for e, cls in ((E, "accent"), (E2, "second")):
            f.seg((0, 0), e, cls).seg(e, H, cls).dot(e, 5, "box")
        lines += [("elbow down", "t-accent"), ("elbow up", "t-second")]
    f.notes(410, lines)
    f.save(f"inverse-geometry/two-{i}")

# Walk 2: the triangle that gives the elbow.
for i in range(1, 4):
    f = base()
    f.arm(30, 60)
    f.seg((0, 0), H, "accent")
    lines = [("r = 0.304 m", "t-accent")]
    if i >= 2:
        f.seg(E, (E[0] + 0.07 * 0.866, E[1] + 0.07 * 0.5), "line dash").arc(E, 0.045, 30, 90, "second")
        lines.append(("t2: the bend at the elbow", "t-second"))
    if i >= 3:
        f.arc(E, 0.035, 90, 210, "line")
        lines.append(("inside angle = 180 - t2", ""))
    f.notes(410, lines)
    f.save(f"inverse-geometry/elbow-{i}")

# Walk 3: the shoulder angle is one angle take another.
direction = degrees(atan2(H[1], H[0]))
for i in range(1, 4):
    f = base()
    f.arm(30, 60)
    f.seg((0, 0), H, "line dash")
    f.arc((0, 0), 0.09, 0, direction, "accent")
    lines = [(f"to the target: {direction:.1f} deg", "t-accent")]
    if i >= 2:
        f.arc((0, 0), 0.12, 30, direction, "second")
        lines.append((f"arm's own offset: {direction - 30:.1f}", "t-second"))
    if i >= 3:
        f.arc((0, 0), 0.05, 0, 30, "line")
        lines.append((f"t1 = {direction:.1f} - {direction - 30:.1f} = 30.0", ""))
    f.notes(410, lines)
    f.save(f"inverse-geometry/shoulder-{i}")

# Walk 4: a target out of reach, then clamped.
T = (0.45, 0.20)
clamped = degrees(atan2(T[1], T[0]))
for i in range(1, 4):
    f = View(90, 280, 700)
    f.seg((-0.08, 0), (0.50, 0), "axis")
    f.arc((0, 0), 0.35, -3, 100, "line dash")
    f.dot((0, 0), 6, "box")
    f.path([f.P((T[0] - 0.01, T[1] - 0.01)), f.P((T[0] + 0.01, T[1] + 0.01))], "line")
    f.path([f.P((T[0] - 0.01, T[1] + 0.01)), f.P((T[0] + 0.01, T[1] - 0.01))], "line")
    f.at(T, "target", 0, -16, "dim")
    lines = [("dashed: furthest reach", "dim")]
    if i >= 2:
        _, h = f.arm(clamped, 0, "accent")
        lines.append(("clamped: arm straight", "t-accent"))
    if i >= 3:
        f.seg(h, T, "second")
        lines.append(("0.142 m short", "t-second"))
    f.notes(440, lines, 30)
    f.save(f"inverse-geometry/far-{i}")

# Static: the same target, elbow up and elbow down, over a table.
f = base()
f.arm(30, 60, "accent")
f.arm(*UP, "second")
f.seg((-0.08, 0), (0.36, 0), "line")
f.at((0.36, 0), "table", -4, 18, "dim", "end")
f.notes(410, [("elbow down: t2 = +60.1", "t-accent"), ("elbow up:   t2 = -60.1", "t-second"), ("same hand position", "dim")])
f.save("inverse-geometry/both")
