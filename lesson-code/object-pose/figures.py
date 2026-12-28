import contextlib
import io
import runpy
import sys
from pathlib import Path
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    err = runpy.run_path(str(here / "01_errors.py"))
    cloud = runpy.run_path(str(here / "02_pose_from_cloud.py"))
    pnp = runpy.run_path(str(here / "03_pnp.py"))


def shape(f, pts, ox, oy, s, cls):
    p = np.vstack([pts, pts[:1]])
    f.path([(ox + x * s, oy - y * s) for x, y in p], cls)


def dots(f, pts, ox, oy, s, cls="second", r=3):
    for x, y in pts:
        f.circle(ox + x * s, oy - y * s, r, cls)


# Walk: what a pose is, on a table
place, ell = err["place"], err["ell"]
for i, (deg, pos, note) in enumerate([(0, (0, 0), "the object's own frame: origin at its middle"),
                                      (0, (6, 2), "position: where that origin is, two numbers on a table"),
                                      (50, (6, 2), "orientation: how far it is turned, one more number")], 1):
    f = Fig(640, 320)
    O = (160, 250)
    S = 30
    f.arrow(O[0], O[1], O[0] + 70, O[1], "line")
    f.arrow(O[0], O[1], O[0], O[1] - 70, "line")
    f.text(O[0] + 78, O[1] + 4, "x", "dim", "start")
    f.text(O[0], O[1] - 78, "y", "dim")
    shape(f, place(ell, deg, pos), O[0], O[1], S, "accent")
    c = (O[0] + pos[0] * S, O[1] - pos[1] * S)
    a = np.radians(deg)
    f.arrow(c[0], c[1], c[0] + 45 * np.cos(a), c[1] - 45 * np.sin(a), "second")
    f.circle(*c, 4, "fill-ink")
    f.text(320, 28, note, "t-accent")
    f.save(f"object-pose/pose-{i}")

# Walk: main direction, then fitting
scene, direction, by_axis, by_fit, turn = (cloud[k] for k in ["scene", "direction", "by_axis", "by_fitting", "turn"])
model, seen = scene("ell", 30, 30)
mid = model.mean(axis=0)


def posed(angle):
    """The model turned by `angle` and put where the estimate says."""
    return (model - mid) @ turn(angle).T + seen.mean(axis=0)


_, fitted = by_fit(model, seen)
for i, note in enumerate(["points seen on the L, with the right side hidden",
                          "their middle and the line along which they spread most",
                          f"that line says {by_axis(model, seen):.0f} degrees. The truth is 30",
                          f"fitting the whole stored shape says {fitted:.0f} degrees"], 1):
    f = Fig(640, 340)
    O, S = (190, 215), 32
    dots(f, seen, *O, S)
    c = seen.mean(axis=0)
    cx, cy = O[0] + c[0] * S, O[1] - c[1] * S
    if i >= 2:
        a = np.radians(direction(seen))
        f.line(cx - 130 * np.cos(a), cy + 130 * np.sin(a), cx + 130 * np.cos(a), cy - 130 * np.sin(a), "line dash")
        f.circle(cx, cy, 5, "fill-ink")
    if i == 3:
        shape(f, posed(by_axis(model, seen)), *O, S, "accent")
    if i == 4:
        # the fitted turn, then slid until the seen points sit on the outline
        full = (model - mid) @ turn(fitted).T + mid + (1.5, -1.0)
        for _ in range(60):
            d = np.linalg.norm(seen[:, None] - full[None], axis=2)
            full = full + (seen - full[d.argmin(axis=1)]).mean(axis=0)
        shape(f, full, *O, S, "accent")
    f.text(320, 28, note, "t-accent")
    f.save(f"object-pose/cloud-{i}")

# Walk: ADD against ADD-S on a turned bar
bar = err["bar"]
true, found = place(bar, 0), place(bar, 180)
pick = [0, 40, 80, 120, 160]
for i, note in enumerate(["an oblong block, and an estimate turned half a turn: same outline",
                          f"ADD joins each point to the same point: average {err['add'](bar, (0, (0, 0)), (180, (0, 0))):.1f} cm",
                          "ADD-S joins each point to the nearest one: the average is nothing"], 1):
    f = Fig(640, 300)
    O, S = (320, 160), 40
    shape(f, true, *O, S, "accent")
    for k in pick:
        a, b = true[k], found[k]
        f.circle(O[0] + a[0] * S, O[1] - a[1] * S, 5, "fill-accent")
        if i == 2:
            f.line(O[0] + a[0] * S, O[1] - a[1] * S, O[0] + b[0] * S, O[1] - b[1] * S, "line dash")
        if i == 3:
            f.circle(O[0] + a[0] * S, O[1] - a[1] * S, 10, "second")
    f.text(320, 30, note, "t-accent")
    f.save(f"object-pose/add-{i}")

# Keypoints
cv, K = pnp["cv"], pnp["K"]
proj = cv.projectPoints(pnp["corners"], pnp["true_rvec"], pnp["true_tvec"], K, None)[0].reshape(-1, 2)
f = Fig(640, 320)
P = lambda p: (320 + (p[0] - proj[:, 0].mean()) * 2, 170 + (p[1] - proj[:, 1].mean()) * 2)
for a in range(8):
    for b in range(a + 1, 8):
        if bin(a ^ b).count("1") == 1:
            f.line(*P(proj[a]), *P(proj[b]), "axis")
for k, q in enumerate(pnp["pixels"]):
    f.circle(*P(q), 5, "second" if k == 5 else "fill-accent")
f.text(320, 28, "eight keypoints, as a network might report them", "t-accent")
f.text(320, 308, "orange ring: the one that is badly wrong", "dim")
f.save("object-pose/keypoints")

# The chain to the robot
f = Fig(640, 170)
for x, name in [(30, "robot base"), (255, "camera"), (480, "object")]:
    f.box(x, 60, 130, 46, name)
f.arrow(162, 83, 253, 83)
f.arrow(387, 83, 478, 83)
f.text(208, 45, "T base camera", "dim")
f.text(432, 45, "T camera object", "dim")
f.text(208, 135, "measured once", "dim")
f.text(432, 135, "measured every time", "dim")
f.save("object-pose/chain")
