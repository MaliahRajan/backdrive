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
    search = runpy.run_path(str(here / "02_search.py"))
    bm = runpy.run_path(str(here / "03_opencv.py"))


def picture(f, x0, y0, s, img):
    img = np.clip((img.astype(int) // 32) * 32 + 16, 0, 255)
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


def box(f, x, y, w, h, cls="accent"):
    f.raw(f'<rect class="{cls}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:none;stroke-width:2.5"/>')


# Walk: two cameras, from above
L, R, P = (260, 250), (380, 250), (320, 60)
for i, note in enumerate(["two identical cameras, side by side, facing the same way",
                          "the left camera sees the point right of its centre",
                          "the right camera sees it left of its centre",
                          "the difference between the two is the disparity"], 1):
    f = Fig(640, 310)
    for cam, name in [(L, "left camera"), (R, "right camera")]:
        f.circle(*cam, 5, "fill-ink")
        f.line(cam[0] - 45, 200, cam[0] + 45, 200, "line")
        f.line(cam[0], 250, cam[0], 190, "axis")
    f.text(210, 254, "left camera", "dim", "end")
    f.text(430, 254, "right camera", "dim", "start")
    f.circle(*P, 8, "soft")
    f.text(320, 40, "a point", "dim")
    hit = lambda cam: (cam[0] + (P[0] - cam[0]) * 50 / 190, 200)
    if i >= 2:
        f.line(*L, *P, "accent")
        f.circle(*hit(L), 5, "fill-accent")
    if i >= 3:
        f.line(*R, *P, "second")
        f.circle(*hit(R), 5, "fill-accent")
    if i >= 4:
        f.line(260, 272, 380, 272, "line")
        f.line(260, 266, 260, 278, "line")
        f.line(380, 266, 380, 278, "line")
        f.text(320, 268, "B", "t-accent")
    f.text(320, 302, note, "t-accent")
    f.save(f"stereo-depth/two-{i}")

p = Plot((5, 100), (0, 6), "disparity d (pixels)", "depth Z (m), f = 500, B = 0.06 m", xticks=5, yticks=6)
p.series([(d, 500 * 0.06 / d) for d in np.linspace(5, 100, 200)])
for d in (10, 25, 50):
    p.circle(p.X(d), p.Y(30 / d), 4, "fill-accent")
p.label(13, 3.1, "10 px: 3 m")
p.label(27, 1.5, "25 px: 1.2 m")
p.label(52, 0.9, "50 px: 0.6 m")
p.save("stereo-depth/curve")

# Walk: the search, from the program's own costs
for i, (name, x, note) in enumerate([("speckled", 19, "one clear dip, at the true shift of 8"),
                                     ("plain", 31, "a flat floor of costs: the lowest is noise"),
                                     ("stripes", 50, "several equal dips: the pattern repeats")], 1):
    costs = search["costs"](x)
    top = max(max(costs), 100)
    p = Plot((0, 15), (0, 1200), "shift d (pixels)", f"difference, window on {name} pixels", h=300, xticks=5, yticks=4)
    p.series([(d, c) for d, c in enumerate(costs)])
    for d, c in enumerate(costs):
        p.circle(p.X(d), p.Y(min(c, 1200)), 3.5, "fill-accent")
    p.line(p.X(8), p.t + 30, p.X(8), p.b, "line dash")
    p.label(8.2, 1060, "true shift 8", "dim")
    p.save(f"stereo-depth/search-{i}")

# The pair and its disparity
left, right, disparity = bm["left"], bm["right"], bm["disparity"]
f = Fig(660, 165)
for k, (img, name) in enumerate([(left, "left picture"), (right, "right picture")]):
    picture(f, 5 + k * 330, 8, 2.0 * 2, img[2::4, 2::4])
f.h = 290
f.text(165, 272, "left picture", "t-accent")
f.text(495, 272, "right picture: box moved further", "t-accent")
f.save("stereo-depth/pair")

shown = np.where(disparity < 0, 0, np.clip(disparity * 5, 0, 255)).astype(np.uint8)
f = Fig(640, 320)
picture(f, 160, 8, 4, shown[2::4, 2::4])
f.text(320, 272, "bright = large disparity = near", "t-accent")
f.text(320, 296, "black = no answer", "dim")
f.save("stereo-depth/map")

# Occlusion, from above
f = Fig(640, 320)
Lc, Rc = (280, 280), (360, 280)
f.line(80, 40, 560, 40, "line")
f.text(90, 28, "wall", "dim", "start")
f.line(300, 160, 380, 160, "second")
f.text(390, 164, "box", "t-second", "start")
for c in (Lc, Rc):
    f.circle(*c, 5, "fill-ink")
f.text(270, 300, "left", "dim", "end")
f.text(370, 300, "right", "dim", "start")
past = lambda cam: cam[0] + (300 - cam[0]) * (280 - 40) / (280 - 160)
f.line(*Lc, past(Lc), 40, "accent")
f.line(*Rc, past(Rc), 40, "accent")
f.line(past(Rc), 40, past(Lc), 40, "second")
f.text(200, 66, "only the left camera", "t-second", "end")
f.text(200, 86, "sees this strip", "t-second", "end")
f.arrow(208, 74, (past(Lc) + past(Rc)) / 2, 46, "line", head=6)
f.save("stereo-depth/occlusion")

# Walk: the step in depth
for i, Z in enumerate((0.6, 1.2, 2.5), 1):
    d = 30 / Z
    step = 30 / (round(d) - 1) - Z
    p = Plot((0, 3), (0, 40), "depth Z (m)", "cm of depth per pixel of disparity", xticks=6, yticks=4)
    p.series([(z, 100 * z * z / 30) for z in np.linspace(0.05, 3, 100)])
    p.circle(p.X(Z), p.Y(100 * Z * Z / 30), 6, "fill-accent")
    p.label(0.3, 30, f"at {Z} m: about {100 * Z * Z / 30:.1f} cm per pixel")
    p.save(f"stereo-depth/error-{i}")

p = Plot((0, 3), (0, 40), "depth Z (m)", "cm per pixel", xticks=6, yticks=4)
for B, cls in [(0.06, "accent"), (0.12, "second")]:
    p.series([(z, min(40, 100 * z * z / (500 * B))) for z in np.linspace(0.05, 3, 100)], cls)
p.label(1.5, 14, "B = 6 cm")
p.label(2.45, 7, "B = 12 cm", "t-second")
p.save("stereo-depth/baseline")
