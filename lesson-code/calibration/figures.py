import contextlib
import io
import runpy
import sys
from pathlib import Path
import cv2 as cv
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    bend = runpy.run_path(str(here / "01_distort.py"))
    cal = runpy.run_path(str(here / "02_calibrate.py"), run_name="figures")


def picture(f, x0, y0, s, img):
    img = np.clip((img.astype(int) // 16) * 16 + 8, 0, 255)
    runs = {}
    for r, row in enumerate(img):
        c = 0
        while c < len(row):
            e = c
            while e < len(row) and row[e] == row[c]:
                e += 1
            runs.setdefault(int(min(row[c], 255)), []).append(
                f"M{x0 + c * s:g} {y0 + r * s:g}h{(e - c) * s:g}v{s:g}h{-(e - c) * s:g}z")
            c = e
    for v, parts in runs.items():
        f.raw(f'<path style="fill:rgb({v},{v},{v})" d="{"".join(parts)}"/>')


def grid(f, k1, ox, oy, size=220):
    """A square grid as a lens with this k1 would record it."""
    def place(x, y):
        s = 1 + k1 * (x * x + y * y)
        return ox + x * s * size, oy + y * s * size
    ticks = np.linspace(-0.5, 0.5, 6)
    fine = np.linspace(-0.5, 0.5, 40)
    for t in ticks:
        f.path([place(t, y) for y in fine], "accent")
        f.path([place(x, t) for x in fine], "accent")


for i, (k1, note) in enumerate([(0.0, "k1 = 0: straight lines stay straight"),
                                (-0.3, "k1 = -0.3: barrel distortion"),
                                (0.3, "k1 = +0.3: pincushion distortion")], 1):
    f = Fig(640, 320)
    grid(f, k1, 320, 146)
    f.text(320, 308, note, "t-accent")
    f.save(f"calibration/bend-{i}")

p = Plot((0, 320), (-40, 10), "distance from the centre (pixels)", "shift (pixels), k1 = -0.3, k2 = 0.08", xticks=4, yticks=5)
pts = [(x, 500 * bend["distort"](x / 500, 0)[0] - x) for x in np.linspace(0, 320, 80)]
p.series(pts)
p.circle(p.X(320), p.Y(-35), 4, "fill-accent")
p.label(225, -34, "35 px at the edge")
p.save("calibration/shift")

# Walk: one calibration photo
rng = np.random.default_rng(1)
turn, place = cal["varied"][5]
image = cal["photograph"](turn, place, rng)
ok, corners = cv.findChessboardCorners(image, (7, 5))
# Where the fitted model of the varied set puts the same corners.
_, _, K_fit, dist_fit = cal["calibrate"](cal["varied"])
_, rvec, tvec = cv.solvePnP(cal["corners_3d"], corners, K_fit, dist_fit)
predicted = cv.projectPoints(cal["corners_3d"], rvec, tvec, K_fit, dist_fit)[0]
small = cv.resize(image, (160, 120), interpolation=cv.INTER_AREA)
for i, note in enumerate(["one photo of the board, drawn through a bent lens",
                          "OpenCV finds the 35 inner corners, in order",
                          "the fit predicts where each corner should be"], 1):
    f = Fig(640, 400)
    picture(f, 80, 8, 3, small)
    if i >= 2:
        for c in corners.reshape(-1, 2):
            f.circle(80 + c[0] * 0.75, 8 + c[1] * 0.75, 4, "accent")
    if i == 3:
        for c in predicted.reshape(-1, 2):
            x, y = 80 + c[0] * 0.75, 8 + c[1] * 0.75
            f.line(x - 7, y, x + 7, y, "second")
            f.line(x, y - 7, x, y + 7, "second")
    f.text(320, 390, note, "t-accent")
    f.save(f"calibration/photo-{i}")

# Where the corners fell, varied against lazy
f = Fig(660, 300)
for col, name in enumerate(("varied", "lazy")):
    rng = np.random.default_rng(1)
    x0 = 10 + col * 330
    f.rect(x0, 20, 320, 240, "box", 0)
    for turn, place in cal[name]:
        img = cal["photograph"](turn, place, rng)
        ok, c = cv.findChessboardCorners(img, (7, 5))
        for u, v in c.reshape(-1, 2):
            f.circle(x0 + u / 2, 20 + v / 2, 1.6, "fill-accent")
    f.text(x0 + 160, 284, f"the {name} set: every corner found", "t-accent")
f.save("calibration/coverage")

# Walk: straightening one edge
K = np.array([[500.0, 0, 320], [0, 500.0, 240], [0, 0, 1]])
dist = np.float64([-0.30, 0.08, 0, 0, 0])
line = np.float64([[x, -0.4, 1.0] for x in np.linspace(-0.6, 0.6, 41)])
seen = cv.projectPoints(line, np.zeros(3), np.zeros(3), K, dist)[0][:, 0]
straight = cv.projectPoints(line, np.zeros(3), np.zeros(3), K, None)[0][:, 0]
for i, note in enumerate(["a straight edge as the lens recorded it",
                          "undistort moves each point back along its radius",
                          "after: straight again"], 1):
    f = Fig(640, 320)
    f.rect(160, 16, 320, 240, "box", 0)
    at = lambda p: (160 + p[0] / 2, 16 + p[1] / 2)
    if i < 3:
        f.path([at(p) for p in seen], "accent")
    if i == 2:
        for a, b in zip(seen[::8], straight[::8]):
            f.arrow(*at(a), *at(b), "line", head=5)
    if i >= 2:
        f.path([at(p) for p in straight], "second")
    f.circle(320, 136, 3, "fill-ink")
    f.text(320, 156, "centre", "dim")
    f.text(320, 290, note, "t-accent")
    f.save(f"calibration/straight-{i}")

# Why flat-on views cannot separate focal length from distance
f = Fig(640, 280)
for row, (focal, dist_z, label) in enumerate([(120, 120, "short lens, close board"), (240, 240, "long lens, far board")]):
    y = 80 + row * 120
    ox = 100
    f.circle(ox, y, 5, "fill-ink")
    f.line(ox + focal * 0.5, y - 40, ox + focal * 0.5, y + 40, "line")
    bx = ox + dist_z
    f.line(bx, y - 40, bx, y + 40, "second")
    for s in (-1, 1):
        f.line(ox, y, bx, y + s * 40, "accent")
    f.text(390, y + 4, label, "", "start")
f.text(320, 264, "same size on the screen: a flat-on photo cannot tell them apart", "t-accent")
f.save("calibration/same")
