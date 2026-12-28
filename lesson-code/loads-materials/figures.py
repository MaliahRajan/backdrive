"""Figures for the loads lesson. Deflections are computed; the stress-strain curve is a sketch."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

F, E = 4.905, 3.4e9


def sag(b, h, length=0.2, x=None):
    """Deflection in mm at x along a cantilever with the load on its tip."""
    i = b * h**3 / 12 * 1e-12
    x = length if x is None else x
    return F * x * x * (3 * length - x) / (6 * E * i) * 1000


def wall(f, x, y, h=120):
    f.line(x, y - h / 2, x, y + h / 2)
    for k in range(int(h // 16)):
        f.line(x - 12, y - h / 2 + 8 + k * 16, x, y - h / 2 + k * 16, "axis")


f = Fig(640, 250)
wall(f, 90, 90)
pts = [(90 + 400 * t / 40, 90 + sag(20, 5, x=0.2 * t / 40) * 4) for t in range(41)]
f.line(90, 90, 490, 90, "line dash")
f.path(pts, "accent")
f.arrow(490, 164, 490, 210); f.text(540, 196, "4.9 N")
f.line(560, 90, 590, 90, "axis"); f.arrow(575, 90, 575, pts[-1][1], "line", 6)
f.text(590, 132, "sag", "dim")
f.text(290, 74, "200 mm, unloaded", "dim")
f.text(250, 190, "PLA strip 20 mm wide, 5 mm deep", "dim")
f.text(320, 240, "the sag is drawn at twice the scale of the length", "dim")
f.save("loads-materials/sag")

# Tension: a rod and its stretch.
f = Fig(640, 180)
f.rect(150, 50, 300, 40, "soft", 2)
f.rect(450, 50, 40, 40, "box", 0)
f.arrow(150, 70, 80, 70); f.arrow(490, 70, 560, 70)
f.text(80, 56, "pull", "dim"); f.text(560, 56, "pull", "dim")
f.line(150, 112, 450, 112, "axis"); f.text(300, 130, "length before, L", "dim")
f.line(450, 112, 490, 112, "accent"); f.text(520, 130, "stretch ΔL", "t-accent")
f.text(300, 36, "cross-section area A", "dim")
f.text(320, 168, "stretch drawn far larger than real", "dim")
f.save("loads-materials/rod")

# Stress-strain sketch in four stages.
curve = [(0, 0), (1.0, 0.55), (1.5, 0.72), (2.2, 0.82), (3.5, 0.9), (5, 0.86), (6, 0.78)]
for i, (upto, words) in enumerate([(2, "straight line"), (3, "bending over"), (5, "does not spring back"), (7, "breaks")], 1):
    p = Plot((0, 7), (0, 1), "strain", "stress", w=640, h=280, xticks=0 or 1, yticks=1)
    p.items = [s for s in p.items if "<text" not in s or ">strain<" in s or ">stress<" in s]
    p.series(curve[:upto], "accent")
    x, y = curve[upto - 1]
    p.circle(p.X(x), p.Y(y), 6, "fill-ink")
    p.text(430, 190, words, "t-accent")
    p.save(f"loads-materials/curve-{i}")

# Bending: top stretched, bottom squeezed.
for i, (words, hot) in enumerate([("unloaded: every layer the same length", None), ("loaded: the top is stretched", "top"),
                                  ("the bottom is squeezed", "bottom"), ("the middle keeps its length", "mid")], 1):
    f = Fig(640, 230)
    wall(f, 90, 90, 130)
    bend = 0 if i == 1 else 50
    def layer(off, cls):
        f.path([(90 + 400 * t / 40, 90 + off + bend * (t / 40) ** 2 * (3 - t / 40) / 2) for t in range(41)], cls)
    for off, name in [(-24, "top"), (0, "mid"), (24, "bottom")]:
        layer(off, "accent" if hot == name else "line dash" if name == "mid" else "line")
    if i > 1:
        f.arrow(490, 176, 490, 206); f.text(520, 200, "load")
    f.text(320, 224, words, "dim")
    f.save(f"loads-materials/bend-{i}")

p = Plot((2, 12), (0, 20), "depth of a 20 mm wide PLA strip, mm", "sag, mm", w=640, h=300, xticks=5, yticks=4)
p.series([(h / 10, sag(20, h / 10)) for h in range(50, 121)])
p.circle(p.X(5), p.Y(sag(20, 5)), 5, "fill-accent")
p.circle(p.X(10), p.Y(sag(20, 10)), 5, "fill-accent")
p.label(5.3, sag(20, 5) - 0.5, f"5 mm: {sag(20, 5):.1f} mm")
p.label(10, sag(20, 10) + 2.5, f"10 mm: {sag(20, 10):.1f} mm", anchor="middle")
p.save("loads-materials/depth")

s = 6
FOUR = [(80, 20, 5, "flat"), (240, 10, 10, "square"), (390, 5, 20, "on edge"), (540, 15, 15, "tube")]
for step in range(1, 5):
    f = Fig(640, 210)
    for k, (cx, b, h, name) in enumerate(FOUR[:step]):
        cls = "soft" if k == step - 1 else "box"
        f.rect(cx - b * s / 2, 90 - h * s / 2, b * s, h * s, cls, 0)
        if name == "tube":
            f.rect(round(cx - 11.18 * s / 2, 1), round(90 - 11.18 * s / 2, 1), 67.1, 67.1, "box", 0)
            i_mm = (15**4 - 11.18**4) / 12
        else:
            i_mm = b * h**3 / 12
        f.text(cx, 176, name)
        f.text(cx, 194, f"sag {F * 0.2**3 / (3 * E * i_mm * 1e-12) * 1000:.1f} mm", "t-accent")
    f.text(320, 18, "same 100 mm² of plastic, load pointing down the page", "dim")
    f.save(f"loads-materials/shapes-{step}")
