"""Figures for the printing lesson. The strength plot shows published values."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

# Layers building up.
for i, (n, words) in enumerate([(1, "the first layer, pressed onto the bed"), (3, "each layer is laid on the one below"),
                                (8, "the nozzle rises by one layer height"), (14, "the part is finished")], 1):
    f = Fig(640, 260)
    f.line(100, 210, 540, 210); f.text(560, 214, "bed", "dim", "start")
    for k in range(n):
        f.rect(200, 200 - k * 10, 240, 10, "soft", 4)
    top = 200 - (n - 1) * 10
    if i < 4:
        x = 320
        f.path([(x - 24, top - 40), (x + 24, top - 40), (x + 6, top - 8), (x - 6, top - 8), (x - 24, top - 40)], "line")
        f.text(x + 40, top - 26, "nozzle", "dim", "start")
    f.text(320, 248, words, "dim")
    f.save(f"printing-3d/layers-{i}")

# Orientation: flat against upright, both bent by the same load.
def bar(f, x, upright):
    f.rect(x, 60, 220, 50, "soft", 2)
    if upright:
        for k in range(1, 22):
            f.line(x + k * 10, 60, x + k * 10, 110, "axis")
    else:
        for k in range(1, 5):
            f.line(x, 60 + k * 10, x + 220, 60 + k * 10, "axis")
    f.line(x, 40, x, 140)


for step in (1, 2, 3):
    f = Fig(640, 260)
    bar(f, 60, False)
    f.text(170, 190, "printed lying flat"); f.text(170, 210, "layers run along the part", "dim")
    if step >= 2:
        f.line(62, 60, 250, 60, "accent")
        f.arrow(280, 112, 280, 150); f.text(300, 146, "load", "dim", "start")
        f.text(170, 30, "top face stretched along the lines", "t-accent")
    if step == 3:
        bar(f, 380, True)
        f.line(391, 52, 391, 118, "second")
        f.arrow(600, 112, 600, 150); f.text(595, 172, "load", "dim")
        f.text(490, 190, "printed standing on end"); f.text(490, 210, "layers cross the part", "dim")
        f.text(490, 30, "pull opens a join", "t-second")
    f.save(f"printing-3d/orient-{step}")

# Strength against angle between printed lines and pull.
p = Plot((0, 90), (0, 45), "angle between the printed lines and the pull, degrees", "strength, MPa", w=640, h=300, xticks=6, yticks=3)
data = [(0, 39.95), (30, 27.47), (45, 20.16), (60, 14.17), (90, 7.24)]
p.series(data)
for x, y in data:
    p.circle(p.X(x), p.Y(y), 4, "fill-accent")
p.label(33, 31, "published PLA tensile values")
p.save("printing-3d/angle")

# Cross-sections: walls at the sides, top and bottom layers, infill.
def section(f, x, walls, infill, skin, name):
    s = 9
    f.rect(x, 50, 20 * s, 10 * s, "soft", 0)
    tw, ts = walls * 0.4 * s, skin * s
    f.rect(round(x + tw, 1), round(50 + ts, 1), round(20 * s - 2 * tw, 1), round(10 * s - 2 * ts, 1), "box", 0)
    if infill:
        k = x + tw + 20
        while k < x + 20 * s - tw:
            f.line(k, 50 + ts, k, 50 + 10 * s - ts, "line")
            k += 20
    f.text(x + 90, 168, name)


for i, (walls, infill, skin, name, words) in enumerate([
    (2, 0, 0.8, "2 walls, empty", "walls are the sides; the top and bottom are their own setting"),
    (2, 1, 0.8, "with infill", "infill: a sparse pattern that fills the inside"),
    (5, 0, 0.8, "5 walls", "more walls thicken the sides only"),
    (2, 0, 2.0, "2 mm top and bottom", "thicker top and bottom put plastic in the stretched and squashed faces"),
], 1):
    f = Fig(640, 220)
    section(f, 230, walls, infill, skin, name)
    f.text(320, 210, words, "dim")
    f.save(f"printing-3d/section-{i}")

# Overhang.
f = Fig(640, 250)
f.line(40, 200, 600, 200); f.text(320, 222, "bed", "dim")
for k in range(12):
    f.rect(80 + k * 3, 190 - k * 10, 90, 10, "soft", 2)
f.text(158, 46, "gentle lean: prints", "dim")
for k in range(12):
    f.rect(260 + k * 14, 190 - k * 10, 90, 10, "soft", 2)
f.text(370, 46, "steep lean: may sag", "t-second")
f.rect(530, 80, 30, 120, "soft", 2); f.rect(530, 70, 90, 10, "soft", 2)
for k in range(5):
    f.line(570 + k * 10, 82, 570 + k * 10, 198, "line dash")
f.text(575, 58, "flat ledge", "dim"); f.text(565, 242, "dashed: support", "dim")
f.save("printing-3d/overhang")

# Warping.
f = Fig(640, 180)
f.line(100, 130, 540, 130); f.text(320, 158, "corners lift off the bed as the plastic cools and shrinks", "dim")
f.path([(160, 110), (240, 128), (400, 128), (480, 110), (480, 80), (400, 96), (240, 96), (160, 80), (160, 110)], "accent")
f.arrow(160, 70, 190, 50); f.arrow(480, 70, 450, 50)
f.text(320, 40, "upper layers pull inwards", "dim")
f.save("printing-3d/warp")
