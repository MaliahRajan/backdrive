import contextlib
import io
import runpy
import sys
from pathlib import Path
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    back = runpy.run_path(str(here / "01_backproject.py"))
    plane = runpy.run_path(str(here / "02_plane.py"))
    flat = runpy.run_path(str(here / "03_icp2d.py"))

# Walk: one pixel becomes one point, seen from the side
H, tilt = back["HEIGHT"], back["TILT"]
ray = np.array([np.cos(tilt) - np.sin(tilt) * (100 - 60) / 120, -np.sin(tilt) - np.cos(tilt) * (100 - 60) / 120])
depth = back["depth"][100, 80]
S = lambda x, z: (120 + x * 900, 320 - z * 500)
for i, note in enumerate(["the pixel fixes a direction from the camera",
                          f"the depth says how far along: Z = {depth:.3f} m, measured along the view",
                          "turn and shift by the camera's pose: a point in the robot frame"], 1):
    f = Fig(640, 380)
    cam = S(0, H)
    f.line(40, 320, 600, 320, "line")
    f.text(590, 338, "floor", "dim", "end")
    f.circle(*cam, 7, "fill-ink")
    f.text(cam[0] - 14, cam[1] + 4, "camera", "dim", "end")
    view = (np.cos(tilt), -np.sin(tilt))
    f.line(*cam, *S(view[0] * depth, H + view[1] * depth), "line dash")
    f.text(*S(view[0] * depth + 0.02, H + view[1] * depth), "straight ahead", "dim", "start")
    end = S(ray[0] * depth, H + ray[1] * depth)
    f.line(*cam, *end, "accent")
    if i >= 2:
        f.circle(*end, 6, "fill-accent")
    if i >= 3:
        f.arrow(120, 342, end[0], 342, "second")
        f.line(120, 320, 120, 348, "axis")
        f.line(end[0], 320, end[0], 348, "axis")
        f.text((120 + end[0]) / 2, 358, f"x = {ray[0] * depth:.3f} m in front of the robot", "t-second")
    f.text(320, 30, note, "t-accent")
    f.save(f"point-clouds/pixel-{i}")

# The cloud before and after thinning, seen from above
robot, thin = back["robot"], back["thin"]
f = Fig(640, 320)
for k, (pts, name) in enumerate([(robot[::9], "every ninth of the raw points"), (thin, "one point per 2 cm cube")]):
    for cls, keep in [("fill-ink", pts[:, 2] <= 0.02), ("fill-accent", pts[:, 2] > 0.02)]:
        d = "".join(f"M{160 + k * 320 - y * 150:.0f} {270 - x * 210:.0f}h2v2h-2z" for x, y, z in pts[keep])
        f.raw(f'<path class="{cls}" d="{d}"/>')
    f.text(160 + k * 320, 298, name, "dim")
f.text(320, 24, "from above, blue: higher than 2 cm, black: floor", "t-accent")
f.save("point-clouds/thinned")

# Walk: RANSAC, side view
cloud, best = plane["cloud"], plane["best"]
P = lambda x, z: (60 + (x - 0.2) * 740, 260 - z * 1100)
pick = np.arange(0, len(cloud), 6)
for i, note in enumerate(["a cloud from the side: floor, and the front and top of a box",
                          "a poor guess: three points that include the box. Few others agree",
                          "a good guess: three floor points. Most of the cloud agrees",
                          "remove those, and what is left is the thing on the floor"], 1):
    f = Fig(640, 320)
    for k in pick:
        if i == 4 and best[k]:
            continue
        cls = "fill-accent" if (i == 3 and best[k]) else "fill-ink"
        f.circle(*P(cloud[k][0], cloud[k][2]), 1.8, cls)
    if i == 2:
        a, b = (0.3, 0.0), (0.5, 0.1)
        f.line(*P(*a), *P(0.62, 0.16), "second")
        for q in (a, b):
            f.circle(*P(*q), 6, "soft")
    if i == 3:
        f.line(*P(0.2, 0), *P(0.9, 0), "second")
        for x in (0.28, 0.66, 0.82):
            f.circle(*P(x, 0), 6, "soft")
    f.text(320, 40, note, "t-accent")
    f.text(320, 300, "distance from the robot, to the right", "dim")
    f.save(f"point-clouds/ransac-{i}")

# Centroid of what is seen
left = plane["left"]
f = Fig(640, 320)
P = lambda x, z: (200 + (x - 0.45) * 2400, 270 - z * 2200)
f.line(60, 270, 580, 270, "line")
f.rect(P(0.45, 0.10)[0], P(0.45, 0.10)[1], 240, 220, "box", 0)
for k in range(0, len(left), 2):
    f.circle(*P(left[k][0], left[k][2]), 2, "fill-accent")
m = left.mean(axis=0)
f.circle(*P(m[0], m[2]), 8, "soft")
f.circle(*P(0.5, 0.05), 6, "fill-ink")
f.text(P(0.5, 0.05)[0] + 12, P(0.5, 0.05)[1] + 18, "true middle", "", "start")
f.text(P(m[0], m[2])[0] - 6, P(m[0], m[2])[1] + 30, "mean of the points", "t-accent")
f.text(320, 300, "a side view: only the two faces turned to the camera are measured", "dim")
f.save("point-clouds/middle")

# Walk: ICP on the flat outline
sample, turn, ELL, best_fit = flat["sample"], flat["turn"], flat["ELL"], flat["best_fit"]
old = sample(ELL, 0.0, 0.1)
true = sample(ELL, 0.25)
middle = true.mean(axis=0)
new = (true - middle) @ turn(60).T + middle + (1.5, -1.0)
Q = lambda p: (210 + p[0] * 30, 250 - p[1] * 30)


def draw(points, note, links, name):
    f = Fig(640, 360)
    partner = old[np.linalg.norm(points[:, None, :] - old[None], axis=2).argmin(axis=1)]
    for p in old[::3]:
        f.circle(*Q(p), 1.6, "fill-ink")
    if links:
        for p, q in zip(points, partner):
            f.line(*Q(p), *Q(q), "axis")
    for p in points:
        f.circle(*Q(p), 4, "second")
    f.text(320, 30, note, "t-accent")
    f.save(name)
    return partner


draw(new, "the new scan (orange) starts turned and shifted", False, "point-clouds/icp-1")
partner = draw(new, "join each new point to its nearest stored point", True, "point-clouds/icp-2")
angle, shift = best_fit(new, partner)
new = new @ turn(angle).T + shift
draw(new, "move the whole scan to fit those partners as well as it can", True, "point-clouds/icp-3")
for _ in range(25):
    partner = old[np.linalg.norm(new[:, None, :] - old[None], axis=2).argmin(axis=1)]
    angle, shift = best_fit(new, partner)
    new = new @ turn(angle).T + shift
draw(new, "find partners again, move again, until nothing improves", False, "point-clouds/icp-4")

# The wall slide
f = Fig(640, 240)
for x0, note, y in [(0, "true place", 70), (-1.45, "also a perfect fit", 160)]:
    f.line(90, y, 460, y, "line")
    for p in sample(flat["PIECE"], 0.25):
        f.circle(110 + (p[0] + x0) * 36, y, 4, "second")
    f.text(480, y + 4, note, "dim", "start")
f.text(320, 30, "a piece of a straight wall fits at many places", "t-accent")
f.text(320, 215, "line: stored wall. rings: new scan", "dim")
f.save("point-clouds/slide")
