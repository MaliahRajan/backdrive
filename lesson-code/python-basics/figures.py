import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig


def names(i):
    f = Fig(640, 200)
    code = ["gap_cm = 100", "speed_cm_s = 20", "gap_cm = gap_cm - 10"]
    lit = [0, 1, 2, 2][i]
    for k, line in enumerate(code):
        f.rect(20, 24 + k * 46, 220, 34, "soft" if k == lit else "box", 6)
        f.text(32, 46 + k * 46, line, "", "start")
    f.text(350, 20, "name", "dim"); f.text(540, 20, "value", "dim")
    gap = 90 if i == 3 else 100
    f.box(290, 30, 120, 36, "gap_cm"); f.box(500, 30, 80, 36, gap, "", "soft" if i in (0, 3) else "box")
    f.arrow(412, 48, 496, 48)
    if i:
        f.box(290, 92, 120, 36, "speed_cm_s"); f.box(500, 92, 80, 36, 20, "", "soft" if i == 1 else "box")
        f.arrow(412, 110, 496, 110)
    if i == 2:
        f.box(300, 148, 270, 36, "right side: 100 - 10 = 90", "", "soft")
    if i == 3:
        f.text(435, 170, "the old 100 is no longer named", "dim")
    f.save(f"python-basics/names-{i + 1}")


for i in range(4):
    names(i)

for n, (gap, hot) in enumerate([(80, 2), (45, 1), (20, 0)], 1):
    f = Fig(640, 230)
    f.text(320, 22, f"gap_cm = {gap}")
    for k, (ask, do) in enumerate([("gap_cm <= 30 ?", "speed 0"), ("gap_cm <= 50 ?", "speed 10"), ("else", "speed 20")]):
        y = 40 + k * 64
        f.box(130, y, 180, 40, ask)
        f.box(420, y, 130, 40, do, "", "soft" if k == hot else "box")
        f.arrow(312, y + 20, 416, y + 20, "accent" if k == hot else "line")
        if k < 2:
            f.text(364, y + 12, "yes", "t-accent" if k == hot else "dim")
            f.arrow(220, y + 42, 220, y + 62)
            f.text(232, y + 57, "no", "dim", "start")
    f.save(f"python-basics/branch-{n}")

for n, (gap, hot, say) in enumerate([(50, 0, "50 > 30 is True"), (40, 1, "one trip done"), (30, 1, "two trips done"), (30, 2, "30 > 30 is False")], 1):
    f = Fig(640, 230)
    f.box(220, 14, 200, 40, "gap_cm > 30 ?", "", "soft" if hot == 0 else "box")
    f.box(220, 96, 200, 40, "move 10 cm", "", "soft" if hot == 1 else "box")
    f.box(220, 176, 200, 40, 'print "motors off"', "", "soft" if hot == 2 else "box")
    f.arrow(320, 56, 320, 92); f.text(334, 78, "True", "dim", "start")
    f.path([(218, 116), (160, 116), (160, 34)], "line"); f.arrow(160, 34, 216, 34)
    f.path([(422, 34), (480, 34), (480, 196)], "line"); f.arrow(480, 196, 424, 196); f.text(492, 116, "False", "dim", "start")
    f.text(80, 196, f"gap_cm = {gap}", "t-accent"); f.text(80, 216, say, "dim")
    f.save(f"python-basics/while-{n}")

lines = ["Traceback (most recent call last):", '  File "wall.py", line 4, in <module>', '    print("stopped at " + gap_cm)',
         "          ~~~~~~~~~~~~~~^~~~~~~~", 'TypeError: can only concatenate str (not "int") to str']
for n, (hot, say) in enumerate([((4,), "1. what went wrong"), ((1,), "2. where"), ((2, 3), "3. which part of the line")], 1):
    f = Fig(640, 200)
    for k, line in enumerate(lines):
        y = 20 + k * 28
        if k in hot:
            f.rect(14, y - 4, 612, 26, "soft", 5)
        f.raw(f'<text x="26" y="{y + 13}" text-anchor="start" xml:space="preserve">{line.replace("<", "&lt;").replace(">", "&gt;")}</text>')
    f.text(320, 190, say, "t-accent")
    f.save(f"python-basics/traceback-{n}")

f = Fig(640, 120)
x = lambda cm: 40 + cm * 5.6
for a, b, title, cls in [(0, 30, "stop", "soft"), (30, 50, "speed 10", "box"), (50, 100, "speed 20", "box")]:
    f.rect(x(a), 30, x(b) - x(a), 36, cls, 0); f.text((x(a) + x(b)) / 2, 53, title)
for cm in (0, 30, 50, 100):
    f.line(x(cm), 66, x(cm), 74); f.text(x(cm), 92, f"{cm} cm", "dim")
f.text(320, 114, "gap to the wall; 30 and 50 belong to the band on their left", "dim")
f.save("python-basics/bands")

def robot(f, x, y):
    """A two-wheeled robot seen from the side. x is its front and y the ground."""
    f.rect(x - 70, y - 52, 70, 38, "soft"); f.circle(x - 54, y - 11, 11); f.circle(x - 16, y - 11, 11)
    f.circle(x - 7, y - 40, 5, "fill-accent")


def facing(f, gap, y, wall=560, note=""):
    """The robot `gap` cm short of a wall, drawn at 4 units to the cm."""
    x = wall - gap * 4
    robot(f, x, y)
    f.line(wall, y - 78, wall, y, "line"); f.text(wall + 30, y - 30, "wall", "dim")
    f.line(20, y, 620, y, "axis")
    if gap:
        f.line(x, y - 40, wall, y - 40, "line dash"); f.text((x + wall) / 2, y - 48, f"{gap:g} cm", "t-accent")
    if note:
        f.text(320, y + 24, note, "dim")

for n, (gap, say) in enumerate([(100, "gap_cm = 100: motors on"), (60, "gap_cm = 60: motors on"), (30, "gap_cm = 30: motors off")], 1):
    f = Fig(640, 140)
    facing(f, gap, 100, note=say)
    f.save(f"python-basics/drive-{n}")
