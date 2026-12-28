"""Figures for the CAD lesson. Plate sizes come from the same rule as 01_plate.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

S = 6  # pixels per mm


def plate(f, ox, oy, width, holes, height=30, cls="soft"):
    f.rect(ox, oy, width * S, height * S, cls, 2)
    for x in holes:
        f.circle(ox + x * S, oy + height * S / 2, 2 * S, "box")


def dim(f, x1, x2, y, label):
    f.line(x1, y, x2, y, "line")
    f.line(x1, y - 6, x1, y + 6); f.line(x2, y - 6, x2, y + 6)
    f.text((x1 + x2) / 2, y - 6, label, "t-accent")


# Walk: sketch, constrain, pad, holes.
f = Fig(640, 270)
f.path([(150, 62), (500, 75), (492, 228), (160, 236), (150, 62)], "line")
f.text(320, 260, "a rough sketch: the corners are only roughly square", "dim")
f.save("cad/build-1")
f = Fig(640, 270)
f.rect(140, 40, 360, 180, "box", 0)
dim(f, 140, 500, 24, "60 mm")
f.line(520, 40, 520, 220); f.line(514, 40, 526, 40); f.line(514, 220, 526, 220); f.text(560, 134, "30 mm", "t-accent")
f.text(320, 130, "lines made level and upright", "dim")
f.text(320, 260, "constrained and dimensioned: nothing can move", "dim")
f.save("cad/build-2")
f = Fig(640, 270)
f.path([(140, 90), (460, 90), (500, 50), (180, 50), (140, 90)], "line")
f.rect(140, 90, 320, 90, "soft", 0)
f.path([(460, 90), (500, 50), (500, 140), (460, 180)], "line")
f.text(560, 120, "5 mm", "t-accent")
f.text(320, 260, "padded: the flat shape pulled up into a solid", "dim")
f.save("cad/build-3")
f = Fig(640, 270)
plate(f, 140, 40, 60, (8, 52))
dim(f, 140, 188, 130, "8")
dim(f, 452, 500, 130, "8")
f.text(320, 260, "two holes, each placed from its own end", "dim")
f.save("cad/build-4")

# Typed against linked at three widths.
f = Fig(640, 300)
for i, width in enumerate([60, 80, 50]):
    y = 20 + i * 90
    f.text(40, y + 36, f"{width} mm", "dim")
    for ox, holes in [(90, (8, 52)), (370, (8, width - 8))]:
        f.rect(ox, y, width * 3.2, 54, "soft", 2)
        for x in holes:
            f.circle(ox + x * 3.2, y + 27, 6.4)
f.text(185, 292, "typed positions", "dim"); f.text(465, 292, "linked positions", "dim")
f.save("cad/linked")

# Caliper: three ways of measuring.
def bar(f, slide):
    f.rect(60, 70, 500, 22, "box", 2)
    f.rect(slide, 70, 120, 32, "soft", 4); f.text(slide + 60, 90, "22.00")

f = Fig(640, 230); bar(f, 176)
f.path([(90, 92), (90, 190), (110, 190), (110, 92)], "line"); f.path([(196, 102), (196, 190), (176, 190), (176, 102)], "line")
f.circle(143, 148, 33, "soft")
f.text(470, 150, "outside jaws", "t-accent"); f.text(320, 218, "close them gently, square to the part", "dim")
f.save("cad/caliper-1")
f = Fig(640, 230); bar(f, 230)
f.path([(120, 70), (120, 30), (140, 70)], "line"); f.path([(264, 70), (264, 30), (244, 70)], "line")
f.path([(108, 14), (108, 52), (120, 52)], "second"); f.path([(276, 14), (276, 52), (264, 52)], "second")
f.text(470, 40, "inside jaws", "t-accent"); f.text(320, 218, "for holes and slots: rock them to find the widest", "dim")
f.save("cad/caliper-2")
f = Fig(640, 230); bar(f, 230)
f.line(560, 81, 610, 81, "accent")
f.path([(520, 120), (560, 120), (560, 190), (610, 190), (610, 120), (630, 120)], "second")
f.line(610, 81, 610, 190, "line dash")
f.text(440, 160, "depth rod", "t-accent"); f.text(320, 218, "hold the end of the bar flat on the face", "dim")
f.save("cad/caliper-3")

# Clearance and interference.
f = Fig(640, 240)
for cx, hole, words, note in [(120, 92, "clearance", "hole bigger: slides"), (320, 82, "transition", "almost the same"), (520, 70, "interference", "hole smaller: pressed in")]:
    f.circle(cx, 100, hole / 2 + 14, "soft"); f.circle(cx, 100, hole / 2, "box")
    f.circle(cx, 100, 40, "second")
    f.text(cx, 196, words); f.text(cx, 214, note, "dim")
f.text(320, 24, "orange: the pin. Gaps are drawn far larger than real", "dim")
f.save("cad/fits")

# Test coupon frames.
sizes = [8.0, 8.2, 8.4, 8.6]
for i in range(1, 5):
    f = Fig(640, 180)
    f.rect(60, 40, 520, 80, "soft", 6)
    for k, d in enumerate(sizes):
        x = 125 + k * 130
        f.circle(x, 80, d * 3, "box")
        f.text(x, 140, f"{d:.1f}", "dim")
        if k < i:
            printed = d - 0.3
            gap = printed - 8.0
            f.text(x, 28, "will not go" if gap < 0 else "slides" if gap <= 0.35 else "rattles", "t-accent")
    f.text(320, 170, "drawn hole sizes, mm, for an 8 mm pin", "dim")
    f.save(f"cad/coupon-{i}")

# Stack-up.
f = Fig(640, 170)
x = 80
for k in range(4):
    f.rect(x, 50, 120, 46, "soft", 2); f.text(x + 60, 78, "10 ± 0.2"); x += 120
dim(f, 80, 560, 130, "40 ± 0.8 at worst")
f.text(320, 30, "four spacers in a row", "dim")
f.save("cad/stack")
