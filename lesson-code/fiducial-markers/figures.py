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
    find = runpy.run_path(str(here / "01_detect.py"))
    search = runpy.run_path(str(here / "03_search.py"))

words = find["words"]
cv = find["cv"]
cells = cv.aruco.generateImageMarker(words, 7, 6) > 127          # one value per cell


def grid(f, x0, y0, s, bits, numbers=False):
    for r in range(bits.shape[0]):
        for c in range(bits.shape[1]):
            v = 255 if bits[r, c] else 20
            f.raw(f'<rect x="{x0 + c * s}" y="{y0 + r * s}" width="{s}" height="{s}" style="fill:rgb({v},{v},{v});stroke:#888;stroke-width:1"/>')
            if numbers and 0 < r < 5 and 0 < c < 5:
                ink = "#111" if bits[r, c] else "#fff"
                f.raw(f'<text x="{x0 + c * s + s / 2}" y="{y0 + r * s + s / 2 + 5}" text-anchor="middle" style="fill:{ink};font-size:15px">{int(bits[r, c])}</text>')


# Walk: what is in a marker
for i, note in enumerate(["6 by 6 cells: the outer ring is always black",
                          "the 16 inner cells are bits: white 1, black 0",
                          "turned a quarter, the bits read differently, so the turn is known"], 1):
    f = Fig(640, 300)
    if i < 3:
        grid(f, 230, 50, 30, cells, numbers=i == 2)
    else:
        grid(f, 80, 50, 30, cells, numbers=True)
        grid(f, 380, 50, 30, np.rot90(cells, -1), numbers=True)
        f.text(170, 262, "as stored: marker 7", "dim")
        f.text(470, 262, "seen turned a quarter", "dim")
    f.text(320, 30, note, "t-accent")
    f.save(f"fiducial-markers/bits-{i}")

# Walk: finding it
seen = np.float32([[220, 120], [430, 150], [410, 350], [215, 370]])
quad = [(x * 0.8 - 80, y * 0.8 - 30) for x, y in seen]
for i, note in enumerate(["1. mark the dark places, judged against their surroundings",
                          "2. keep outlines that are close to four-sided",
                          "3. undo the slant, so the cells are square again",
                          "4. read the bits and look them up in the list"], 1):
    f = Fig(640, 320)
    f.text(320, 24, note, "t-accent")
    pts = " ".join(f"{x:.0f},{y:.0f}" for x, y in quad)
    f.raw(f'<polygon class="{"fill-ink" if i == 1 else "soft"}" points="{pts}"/>')
    if i == 2:
        f.path(quad + quad[:1], "accent")
        for q in quad:
            f.circle(*q, 5, "fill-accent")
    if i >= 3:
        f.arrow(290, 160, 390, 160, "line")
        grid(f, 410, 100, 22, cells, numbers=False)
    if i == 4:
        f.text(476, 262, "marker 7", "t-accent")
    f.save(f"fiducial-markers/find-{i}")

# The corner order
f = Fig(640, 320)
for x0, k, name in [(70, 0, "as printed"), (390, -1, "turned a quarter")]:
    grid(f, x0, 70, 30, np.rot90(cells, k))
    spots = [(x0, 70), (x0 + 180, 70), (x0 + 180, 250), (x0, 250)]
    spots = spots[-k:] + spots[:-k]                        # corner 0 travels with the marker
    for n, (x, y) in enumerate(spots):
        dx = -16 if x == x0 else 16
        f.circle(x, y, 6, "soft")
        f.text(x + dx, y + (-8 if y == 70 else 18), str(n), "t-accent")
    f.text(x0 + 90, 290, name, "dim")
f.text(320, 30, "corner 0 is the marker's own top left, wherever it ends up", "t-accent")
f.save("fiducial-markers/order")

# Two answers
f = Fig(640, 300)
corners = search["corners"]
for x0, tilt, name in [(170, 30, "leaning one way"), (470, -30, "leaning the other way")]:
    for Z, cls in [(0.25, "accent"), (2.5, "second")]:
        p = corners(Z, tilt, 0.1) * Z / 0.25
        p = p / 120 * 80
        f.path([(x0 + x, 150 + y) for x, y in np.vstack([p, p[:1]])], cls)
    f.text(x0, 262, name, "dim")
f.text(320, 30, "shapes of a tilted square, drawn at one size", "t-accent")
f.text(320, 286, "blue: from 25 cm. orange: from 2.5 m, very nearly a rectangle", "dim")
f.save("fiducial-markers/shapes")

# Walk: the misfit against tilt, from the program
seen_of = lambda Z, tilt, pic: corners(Z, tilt, 0.1) + 0.3 * search["jitter"](pic)
for i, (Z, tilt, pic, note) in enumerate([(0.5, 30, 1, "0.5 m: one deep dip, at the truth"),
                                          (1.2, 20, 2, "1.2 m: two dips, the true one lower"),
                                          (2.5, 10, 2, "2.5 m: two dips almost level")], 1):
    seen_px = seen_of(Z, tilt, pic)
    pts = [(t, search["best_distance"](seen_px, t)[1]) for t in range(-60, 61, 2)]
    p = Plot((-60, 60), (0, 2), "tilt tried (degrees)", "", xticks=4, yticks=4)
    p.series([(t, e) for t, e in pts if e <= 2])
    p.line(p.X(tilt), p.Y(1.5), p.X(tilt), p.b, "line dash")
    p.label(0, 1.82, note, anchor="middle")
    p.label(tilt + 2, 1.55, "true tilt", "dim")
    p.text(p.l - 40, p.t - 4, "misfit, px", "dim", "start")
    p.save(f"fiducial-markers/dips-{i}")

# Wrong print size
f = Fig(640, 250)
f.circle(60, 125, 7, "fill-ink")
f.text(60, 155, "camera", "dim")
for x, h, cls in [(320, 45, "accent"), (348, 50, "second")]:
    f.line(x, 125 - h, x, 125 + h, cls)
f.line(60, 125, 348, 75, "axis")
f.line(60, 125, 348, 175, "axis")
f.text(312, 62, "real: 90 mm", "t-accent", "end")
f.text(360, 62, "believed: 100 mm", "t-second", "start")
f.text(320, 225, "a larger square farther away covers the same pixels", "dim")
f.save("fiducial-markers/size")

# Walk: guess a pose, predict the corners, compare
found = corners(0.8, 35, 0.1)
for i, (Z, tilt) in enumerate([(1.1, 0), (0.8, 0), (0.8, 35)], 1):
    guess = corners(Z, tilt, 0.1)
    d = guess - found
    misfit = np.sqrt(np.sum(d ** 2) / 4)
    f = Fig(640, 320)
    P = lambda p: (320 + p[0] * 2.6, 160 + p[1] * 2.6)
    f.path([P(p) for p in np.vstack([found, found[:1]])], "line")
    for p in found:
        f.circle(*P(p), 5, "fill-ink")
    for p in guess:
        f.circle(*P(p), 7, "second")
    f.text(320, 30, f"guess {Z} m and {tilt} degrees: misfit {misfit:.1f} pixels", "t-accent")
    f.text(320, 300, "black: corners found. orange: corners the guess predicts", "dim")
    f.save(f"fiducial-markers/guess-{i}")
