import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot
import importlib.util
sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location("width", Path(__file__).parent / "01_width.py")
width = importlib.util.module_from_spec(spec)
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(width)

S = "kicad"

# schematic built up
for step in range(1, 5):
    f = Fig(640, 250)
    f.box(30, 60, 120, 130, "J1", "connector")
    f.box(260, 60, 120, 70, "U1", "regulator")
    f.box(480, 60, 130, 130, "U2", "motion sensor")
    if step >= 2:
        f.line(150, 80, 260, 80, "accent")
        f.text(205, 72, "+5V", "t-accent")
        f.line(380, 80, 480, 80, "accent")
        f.text(430, 72, "+3V3", "t-accent")
    if step >= 3:
        for x in (90, 320, 545):
            y = 130 if x == 320 else 190
            f.line(x, y, x, 214)
            f.line(x - 14, 214, x + 14, 214)
            f.text(x, 232, "GND", "dim")
    if step >= 4:
        for y, name in [(140, "SDA"), (170, "SCL")]:
            f.line(150, y, 200, y, "second")
            f.text(204, y + 4, name, "t-second", "start")
            f.text(426, y + 4, name, "t-second", "end")
            f.line(430, y, 480, y, "second")
    words = ["place the symbols", "wire the power: a net each for 5 V and 3.3 V",
             "GND symbols join by name, with no line between them", "labels with the same name are one net"][step - 1]
    f.text(320, 28, words, "dim")
    f.save(f"{S}/schematic-{step}")

# symbol against footprints
f = Fig(640, 200)
f.text(110, 30, "symbol", "dim")
f.line(40, 100, 70, 100)
f.rect(70, 86, 80, 28, "box", 2)
f.line(150, 100, 180, 100)
f.text(110, 160, "a resistor", "")
f.text(315, 30, "footprint: surface mount", "dim")
f.rect(280, 86, 24, 30, "soft", 2)
f.rect(326, 86, 24, 30, "soft", 2)
f.text(315, 160, "two small pads")
f.text(520, 30, "footprint: through hole", "dim")
for x in (470, 570):
    f.circle(x, 100, 15, "soft")
    f.circle(x, 100, 5, "box")
f.line(485, 100, 555, 100, "line dash")
f.text(520, 160, "two drilled holes")
f.save(f"{S}/footprint")

# placement
for step in range(1, 5):
    f = Fig(640, 280)
    f.rect(90, 30, 460, 210, "box", 6)
    if step == 1:
        for x, y, n in [(130, 60, "J1"), (260, 140, "U2"), (220, 70, "U1"), (390, 90, "J2")]:
            f.rect(x, y, 70, 44, "soft", 4)
            f.text(x + 35, y + 27, n)
        for a, b in [((200, 82), (220, 92)), ((200, 98), (390, 112)), ((262, 114), (290, 140))]:
            f.line(*a, *b, "line dash")
    if step >= 2:
        f.box(100, 108, 70, 54, "J1", "power in")
        f.box(470, 108, 70, 54, "J2", "servo")
    if step >= 3:
        f.box(200, 50, 90, 46, "U1", "regulator")
        f.box(330, 178, 90, 46, "U2", "sensor")
    if step >= 4:
        f.line(170, 135, 470, 135, "second")
        f.text(320, 127, "short, wide power path", "t-second")
    words = ["footprints arrive in a heap, joined by guide lines", "connectors go to the edges, where cables reach",
             "regulator near its input, sensor away from the power path", "high current first, short and wide, with its ground return"][step - 1]
    f.text(320, 266, words, "dim")
    f.save(f"{S}/place-{step}")

# width against current
p = Plot((0, 4), (0, 2.5), "current (A)", "width (mm)", xticks=4, yticks=5)
for rise, cls in [(10, "accent"), (20, "second")]:
    p.series([(i / 20, width.min_width_mm(i / 20, rise)) for i in range(1, 81)], cls)
p.label(2.7, 1.75, "10 °C rise", "t-accent")
p.label(3.3, 0.8, "20 °C rise", "t-second")
p.save(f"{S}/width")

# check and export
for step in range(1, 5):
    f = Fig(640, 200)
    f.rect(40, 20, 360, 130, "box", 6)
    f.line(70, 70, 370, 70, "second")
    if step <= 2:
        f.path([(70, 120), (180, 120), (220, 78), (260, 120), (370, 120)], "accent")
    else:
        f.line(70, 120, 370, 120, "accent")
    if step == 2:
        f.circle(220, 74, 18, "line dash")
        f.text(220, 46, "too close", "t-second")
    if step == 4:
        for i, name in enumerate(["copper layers", "solder mask", "board outline", "drill file"]):
            f.box(430, 14 + i * 36, 180, 30, name, "")
    words = ["two nets routed", "DRC marks the gap that breaks the rule", "move the track and run DRC again",
             "export Gerber files and a drill file"][step - 1]
    f.text(320, 185, words, "dim")
    f.save(f"{S}/check-{step}")
