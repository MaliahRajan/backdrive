import contextlib
import io
import runpy
import sys
from pathlib import Path
import cv2 as cv
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    canny = runpy.run_path(str(here / "02_canny.py"))
    corner = runpy.run_path(str(here / "03_corners.py"))
    match = runpy.run_path(str(here / "04_match.py"))


def shade(f, x, y, w, h, v):
    f.raw(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:rgb({v},{v},{v})"/>')


def picture(f, x0, y0, s, img, step=2):
    """Draw a grey image, joining runs of equal values to keep the file small."""
    img = (img[step // 2::step, step // 2::step].astype(int) // 32) * 32 + 16
    s = s * step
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


def numbers(f, x0, y0, s, img):
    for r in range(img.shape[0]):
        for c in range(img.shape[1]):
            v = int(img[r, c])
            f.raw(f'<rect x="{x0 + c * s}" y="{y0 + r * s}" width="{s}" height="{s}" style="fill:rgb({v},{v},{v});stroke:#888;stroke-width:0.5"/>')
            ink = "#000" if v > 128 else "#fff"
            f.raw(f'<text x="{x0 + c * s + s / 2}" y="{y0 + r * s + s / 2 + 4}" text-anchor="middle" style="fill:{ink};font-size:12px">{v}</text>')


def frame_box(f, x, y, w, h, cls="accent"):
    f.raw(f'<rect class="{cls}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:none;stroke-width:3"/>')


# Walk: the Sobel window on a step
step = np.full((5, 6), 40)
step[:, 3:] = 200
for i, (col, note) in enumerate([(1, "all nine alike: right minus left = 0"),
                                 (2, "200 on the right, 40 on the left: (1 + 2 + 1) x 160 = 640"),
                                 (4, "all nine alike again: 0")], 1):
    f = Fig(640, 270)
    numbers(f, 200, 10, 40, step)
    frame_box(f, 200 + (col - 1) * 40, 10 + 40, 120, 120)
    f.text(320, 236, note, "t-accent")
    f.text(320, 258, "weights: left column -1 -2 -1, right column +1 +2 +1", "dim")
    f.save(f"edges-features/sobel-{i}")

# Picture and gradient strength
smooth = canny["smooth"]
gx = cv.Sobel(smooth, cv.CV_64F, 1, 0)
gy = cv.Sobel(smooth, cv.CV_64F, 0, 1)
strength = np.clip(np.hypot(gx, gy), 0, 255).astype(np.uint8)
f = Fig(660, 290)
picture(f, 5, 8, 2, smooth)
picture(f, 335, 8, 2, strength)
f.text(165, 272, "smoothed picture", "t-accent")
f.text(495, 272, "strength of change (bright = strong)", "t-accent")
f.save("edges-features/strength")

# Walk: Canny
thin = cv.Canny(smooth, 80, 160)
for i, (img, note) in enumerate([(canny["noisy"], "the noisy picture"), (smooth, "after a Gaussian blur"),
                                 (strength, "strength of change: thick, soft bands"),
                                 (thin, "after thinning and two thresholds: one pixel wide")], 1):
    f = Fig(640, 290)
    picture(f, 160, 8, 2, img, step=1 if i == 4 else 2)
    f.text(320, 272, note, "t-accent")
    f.save(f"edges-features/canny-{i}")

# Two thresholds along one edge
f = Fig(640, 260)
vals = [30, 70, 190, 230, 150, 110, 90, 120, 100, 40, 30, 90, 120, 95, 30]
X = lambda i: 70 + i * 36
Y = lambda v: 220 - v * 0.75
f.line(60, Y(0), 600, Y(0), "line")
for level, name in [(160, "high 160"), (80, "low 80")]:
    f.line(60, Y(level), 600, Y(level), "line dash")
    f.text(600, Y(level) - 6, name, "dim", "end")
f.path([(X(i), Y(v)) for i, v in enumerate(vals)], "accent")
for i, v in enumerate(vals):
    f.circle(X(i), Y(v), 4, "fill-accent" if 2 <= i <= 8 else "box")
f.text(X(3), 20, "this run touches the high line: kept", "t-accent")
f.text(X(12), Y(120) - 12, "never does: dropped", "dim")
f.text(330, 248, "strength of change, walking along a line in the picture", "dim")
f.save("edges-features/two-thresholds")

# Walk: the three kinds of window
image = corner["image"]
for i, (name, x, y, note) in enumerate([("flat", 10, 10, "flat: move it any way and nothing changes"),
                                       ("edge", 20, 32, "edge: moving down, along the edge, changes nothing"),
                                       ("corner", 20, 20, "corner: every move changes something")], 1):
    f = Fig(640, 320)
    picture(f, 40, 10, 4.5, image)
    frame_box(f, 40 + (x - 4) * 4.5, 10 + (y - 4) * 4.5, 40.5, 40.5)
    f.text(350, 70, f"the {name} window, moved 2 pixels:", "", "start")
    for k, (label, dx, dy) in enumerate([("right", 2, 0), ("down", 0, 2), ("diagonally", 2, 2)]):
        f.text(350, 108 + k * 28, label, "t-accent", "start")
        f.text(530, 108 + k * 28, corner["change"](x, y, dx, dy), "t-accent", "end")
    f.text(320, 308, note, "dim")
    f.save(f"edges-features/window-{i}")

# Walk and figure: matching
first = match["patterned"]()
M = match["M"]
second = cv.warpAffine(first, M, (320, 240), borderValue=90)
orb, matcher = match["orb"], match["matcher"]


def pairs(a, b):
    p1, d1 = orb.detectAndCompute(a, None)
    p2, d2 = orb.detectAndCompute(b, None)
    out = []
    for m in sorted(matcher.match(d1, d2), key=lambda m: m.distance):
        miss = np.linalg.norm(M @ (*p1[m.queryIdx].pt, 1) - p2[m.trainIdx].pt)
        out.append((p1[m.queryIdx].pt, p2[m.trainIdx].pt, miss < 4))
    return p1, p2, out


def two_views(a, b):
    f = Fig(660, 285)
    picture(f, 5, 8, 1, a)
    picture(f, 335, 8, 1, b)
    return f


p1, p2, found = pairs(first, second)
show = found[::6]
for i, note in enumerate(["two pictures: the camera turned a little",
                          "keypoints: corners found in each",
                          "every sixth match, joined by a line"], 1):
    f = two_views(first, second)
    if i == 2:
        for p in p1:
            f.circle(5 + p.pt[0], 8 + p.pt[1], 3, "accent")
        for p in p2:
            f.circle(335 + p.pt[0], 8 + p.pt[1], 3, "accent")
    if i == 3:
        for a, b, ok in show:
            f.line(5 + a[0], 8 + a[1], 335 + b[0], 8 + b[1], "accent" if ok else "second")
    f.text(330, 272, note, "t-accent")
    f.save(f"edges-features/match-{i}")

tile = match["tiles"]()
tile2 = cv.warpAffine(tile, M, (320, 240), borderValue=90)
_, _, found = pairs(tile, tile2)
f = two_views(tile, tile2)
for a, b, ok in found[::4]:
    f.line(5 + a[0], 8 + a[1], 335 + b[0], 8 + b[1], "accent" if ok else "second")
f.text(330, 272, "tiles: every fourth match, orange means wrong", "t-second")
f.save("edges-features/tiles")
