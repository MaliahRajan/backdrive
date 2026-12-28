import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 24, s, cls, "start")


# Walk 1: from F = m a to torque = m r^2 alpha.
for step in range(1, 5):
    f = Fig(640, 250)
    cx, cy = 60, 200
    mx, my = cx + 180 * cos(radians(35)), cy - 180 * sin(radians(35))
    f.line(cx, cy, mx, my, "line").circle(cx, cy, 7, "box").circle(mx, my, 12, "soft")
    f.text(128, 134, "r", "").text(mx + 24, my + 5, "m")
    lines = [("a point mass on a light rod", "dim")]
    if step >= 2:
        f.arrow(mx, my, mx - 70 * sin(radians(35)), my - 70 * cos(radians(35)), "second")
        lines.append(("push along the circle: F = m a", "t-second"))
    if step >= 3:
        lines.append(("speeding up the turn: a = r alpha", ""))
    if step >= 4:
        lines.append(("torque = r F = r x m x r alpha", ""))
        lines.append(("torque = (m r^2) alpha", "t-accent"))
    notes(f, 320, lines)
    f.save(f"inertia/derive-{step}")

# Static: J against distance for the 0.5 kg weight.
p = Plot((0, 0.4), (0, 0.08), "distance from the axis (m)", "J (kg m^2)", xticks=4, yticks=4)
p.series([(i / 100, 0.5 * (i / 100) ** 2) for i in range(41)])
for r in (0.1, 0.2, 0.4):
    p.circle(p.X(r), p.Y(0.5 * r * r), 5, "fill-ink")
p.label(0.09, 0.012, "0.005")
p.label(0.185, 0.027, "0.020")
p.label(0.385, 0.076, "0.080", "t-accent", "end")
p.save("inertia/distance")

# Walk 2: cutting a rod into pieces.
for step, n in enumerate([1, 2, 4, 10], start=1):
    f = Fig(640, 220)
    x0, L = 80, 400
    f.line(x0, 30, x0, 130, "line dash")
    f.text(x0, 150, "axis", "dim")
    for i in range(n):
        f.rect(x0 + i * L / n, 72, L / n, 14, "box", 0)
        f.circle(x0 + (i + 0.5) * L / n, 79, max(4, 12 - n), "fill-accent")
    J = sum(0.3 / n * ((i + 0.5) * 0.2 / n) ** 2 for i in range(n))
    f.text(320, 185, f"{n} piece{'s' if n > 1 else ''}: sum of m r^2 = {J:.6f} kg m^2")
    f.text(320, 208, "exact value: 0.004000 kg m^2", "dim")
    f.save(f"inertia/pieces-{step}")

# Static: common shapes.
f = Fig(640, 230)
f.line(40, 90, 140, 90, "line").line(90, 40, 90, 140, "line dash")
f.text(90, 172, "rod, middle").text(90, 195, "m L^2 / 12", "t-accent")
f.line(200, 90, 300, 90, "line").line(200, 40, 200, 140, "line dash")
f.text(250, 172, "rod, end").text(250, 195, "m L^2 / 3", "t-accent")
f.circle(405, 90, 46, "soft").circle(405, 90, 4, "fill-ink")
f.text(405, 172, "solid disc").text(405, 195, "m R^2 / 2", "t-accent")
f.circle(550, 90, 46, "box").circle(550, 90, 36, "box").circle(550, 90, 4, "fill-ink")
f.text(550, 172, "thin ring").text(550, 195, "m R^2", "t-accent")
f.save("inertia/shapes")

# Static: the parallel axis theorem on a rod.
f = Fig(640, 220)
f.rect(120, 80, 300, 14, "box", 0).circle(270, 87, 6, "fill-ink")
f.line(270, 40, 270, 140, "line dash").line(120, 40, 120, 140, "line dash")
f.arrow(195, 128, 122, 128, "accent").arrow(195, 128, 268, 128, "accent")
f.text(195, 118, "d = L / 2", "t-accent")
f.text(288, 160, "through the centre of mass", "dim", "start")
f.text(120, 160, "new axis", "dim")
f.text(320, 200, "J new = J centre + m d^2")
f.save("inertia/parallel")

# Walk 3: folding the two-link arm.
L1, L2 = 0.20, 0.15
for step, elbow in enumerate([0, 90, 180], start=1):
    f = Fig(640, 260)
    S = (110, 190)
    s = 900
    e = (S[0] + L1 * s, S[1])
    h = (e[0] + L2 * s * cos(radians(elbow)), e[1] - L2 * s * sin(radians(elbow)))
    mid = ((e[0] + h[0]) / 2, (e[1] + h[1]) / 2)
    f.line(*S, *e, "line")
    if elbow == 180:
        f.line(e[0], e[1] - 12, h[0], h[1] - 12, "line").line(*e, e[0], e[1] - 12, "line")
        mid = (mid[0], mid[1] - 12)
    else:
        f.line(*e, *h, "line")
    f.line(*S, *mid, "accent dash").circle(*S, 7, "box").circle(*e, 5, "box").circle(*mid, 5, "fill-accent")
    d = (L1**2 + (L2 / 2) ** 2 + 2 * L1 * L2 / 2 * cos(radians(elbow))) ** 0.5
    J = 0.3 * L1**2 / 3 + 0.2 * L2**2 / 12 + 0.2 * d * d
    f.text(20, 28, f"elbow bent {elbow} degrees", "", "start")
    f.text(20, 232, f"shoulder to middle of lower link: {d:.3f} m", "t-accent", "start")
    f.text(20, 254, f"J about the shoulder: {J:.5f} kg m^2", "", "start")
    f.save(f"inertia/fold-{step}")
