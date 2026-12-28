import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig

G = 9.81
WEIGHT = 0.5 * G          # the course joint's load
TORQUE = WEIGHT * 0.2


def turn(f, cx, cy, r, a0, a1, cls="accent"):
    """A curved arrow, angles in degrees, anticlockwise on the page."""
    pts = [(cx + r * cos(radians(a0 + (a1 - a0) * i / 30)), cy - r * sin(radians(a0 + (a1 - a0) * i / 30))) for i in range(31)]
    f.path(pts, cls)
    (x1, y1), (x2, y2) = pts[-3], pts[-1]
    return f.arrow(x1, y1, x2, y2, cls, head=7)


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 24, s, cls, "start")


# Walk 1: building the free body diagram of the course joint's arm.
for step in range(1, 5):
    f = Fig(640, 250)
    if step == 1:
        f.rect(40, 90, 50, 60, "box")
        f.text(65, 172, "motor", "dim")
    else:
        f.rect(34, 84, 62, 72, "line dash")
    f.line(80, 120, 260, 120, "line").circle(80, 120, 6, "box").rect(248, 108, 24, 24, "soft", 3)
    f.text(170, 108, "0.2 m", "dim")
    lines = [("the arm as it sits", "dim")]
    if step >= 2:
        lines = [("cut the arm free of the motor", "dim")]
    if step >= 3:
        f.arrow(260, 134, 260, 204, "second")
        lines.append((f"weight {WEIGHT:.3f} N down", "t-second"))
    if step >= 4:
        f.arrow(80, 112, 80, 42, "accent")
        turn(f, 80, 120, 36, 200, 340)
        lines.append((f"joint pushes {WEIGHT:.3f} N up", "t-accent"))
        lines.append((f"motor turns {TORQUE:.3f} N m, anticlockwise", "t-accent"))
    notes(f, 340, lines)
    f.save(f"force-torque/fbd-{step}")

# Static: a camera on two cords, and the three forces drawn head to tail.
f = Fig(640, 260)
f.line(40, 30, 280, 30, "line")
tx, ty = 160, 110
for a in (30, 150):
    f.line(tx, ty, tx + 138 * cos(radians(a)), ty - 138 * sin(radians(a)), "axis")
    f.arrow(tx, ty, tx + 80 * cos(radians(a)), ty - 80 * sin(radians(a)), "accent")
f.rect(140, 110, 40, 28, "soft", 4)
f.arrow(160, 138, 160, 218, "second")
f.text(244, 100, "cord", "t-accent").text(76, 100, "cord", "t-accent").text(176, 214, "weight", "t-second", "start")
ox, oy, L = 450, 70, 100
p1 = (ox, oy + L)
p2 = (p1[0] + L * cos(radians(30)), p1[1] - L * sin(radians(30)))
f.arrow(ox, oy, *p1, "second").arrow(*p1, *p2, "accent").arrow(*p2, ox, oy, "accent")
f.text(ox - 12, oy + 55, "weight", "t-second", "end").text(505, 162, "right cord", "t-accent", "start").text(505, 78, "left cord", "t-accent", "start")
f.text(490, 224, "head to tail: the loop closes", "dim")
f.save("force-torque/camera")

# Walk 2: the couple, with torques taken about three pivots.
for step, (px, name) in enumerate([(None, ""), (320, "middle"), (400, "right force"), (80, "far left")], start=1):
    f = Fig(640, 250)
    f.line(200, 110, 440, 110, "line")
    f.arrow(400, 110, 400, 40, "second").arrow(240, 110, 240, 180, "second")
    f.text(412, 58, "5 N up", "t-second", "start").text(228, 176, "5 N down", "t-second", "end")
    f.text(320, 100, "0.2 m apart", "dim")
    if px is None:
        f.text(320, 225, "total force: 5 - 5 = 0 N")
    else:
        f.circle(px, 110, 7, "soft")
        f.text(px, 134, "pivot", "dim") if px != 400 else f.text(px, 134, "pivot", "dim")
        arm = {320: "0.1 x 5  +  0.1 x 5", 400: "0 x 5  +  0.2 x 5", 80: "1.6 m and 0.8 m arms: 1.6 x 5 - 0.8 x 5 ..."}[px]
        if px == 80:
            # one pixel is 1.25 mm, so the arms are 0.4 m and 0.2 m
            arm = "0.4 x 5  -  0.2 x 5"
        f.text(320, 225, f"about the {name}: {arm} = 1.00 N m")
    f.save(f"force-torque/couple-{step}")

# Static: the two-support shelf as a free body diagram.
f = Fig(640, 240)
X = lambda cm: 100 + cm * 4.4
f.rect(X(0), 100, 440, 10, "box", 2)
for cm, label in [(10, "A"), (70, "B")]:
    f.arrow(X(cm), 170, X(cm), 112, "accent")
    f.text(X(cm), 190, f"{label} at {cm / 100:.2f} m", "t-accent")
for cm, label in [(30, "load 19.62 N"), (50, "shelf 19.62 N")]:
    f.arrow(X(cm), 40, X(cm), 98, "second")
    f.text(X(cm) + (8 if cm == 30 else -8), 30, label, "t-second", "end" if cm == 30 else "start")
f.text(X(0), 224, "forces on the shelf only: blue hold it up, orange pull it down", "dim", "start")
f.save("force-torque/shelf")

# Walk 3: the cable-held link, solved one unknown at a time.
T = TORQUE / (0.1 * sin(radians(30)))
hx, hy = T * cos(radians(30)), WEIGHT - T * sin(radians(30))
for step in range(1, 5):
    f = Fig(640, 270)
    J, C, W = (60, 170), (180, 170), (300, 170)
    f.line(40, 60, 40, 230, "line")
    f.line(*J, *W, "line").circle(*J, 6, "box").rect(288, 158, 24, 24, "soft", 3)
    f.line(*C, 40, C[1] - 140 * sin(radians(30)) / cos(radians(30)), "axis")
    f.text(120, 190, "0.1 m", "dim").text(240, 190, "0.1 m", "dim")
    f.arrow(W[0], 184, W[0], 234, "second")
    f.text(W[0], 254, f"{WEIGHT:.3f} N", "t-second")
    lines = [("unknown: cable pull T, joint force", "dim")]
    f.arrow(C[0], C[1], C[0] - 80 * cos(radians(30)), C[1] - 80 * sin(radians(30)), "accent")
    f.text(128, 108, "T", "t-accent")
    if step >= 2:
        lines.append(("torques about the joint:", ""))
        lines.append((f"T x 0.5 x 0.1 = {TORQUE:.3f}", ""))
        lines.append((f"T = {T:.2f} N", "t-accent"))
    if step >= 3:
        f.arrow(J[0], J[1], J[0] + 62, J[1], "accent")
        lines.append((f"across: joint gives {hx:.2f} N right", "t-accent"))
    if step >= 4:
        f.arrow(J[0], J[1] + 8, J[0], J[1] + 50, "accent")
        lines.append((f"up-down: joint gives {-hy:.3f} N down", "t-accent"))
    notes(f, 350, lines)
    f.save(f"force-torque/cable-{step}")
