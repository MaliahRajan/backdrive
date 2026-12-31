import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

PLACE = {"IDLE": (40, 30), "DRIVING": (440, 30), "ARRIVED": (440, 190), "FAULT": (40, 190)}


def diagram(f, hot=None, shown=5, careless=False):
    """The four states and the arrows between them; `shown` counts the arrows drawn."""
    for name, (x, y) in PLACE.items():
        f.box(x, y, 160, 50, name, "", "soft" if name == hot else "box")
    arrows = [
        ((200, 44, 440, 44), "start", (320, 36)),
        ((440, 68, 200, 68), "stop", (320, 86)),
        ((520, 80, 520, 190), "near", (548, 139)),
        ((440, 80, 200, 190), "timeout", (392, 138)),
        ((100, 190, 100, 80), "reset", (72, 139)),
    ]
    if careless:
        del arrows[4]          # the FAULT reset arrow moves, it is not added to
    for (x1, y1, x2, y2), label, (tx, ty) in arrows[:shown]:
        f.arrow(x1, y1, x2, y2)
        f.text(tx, ty, label, "dim")
    if shown >= 6:
        f.path([(520, 240), (520, 258), (16, 258), (16, 55), (40, 55)], "line")
        f.path([(30, 49), (40, 55), (30, 61)], "line")
        f.text(320, 250, "reset", "dim")
    if careless:
        f.arrow(130, 190, 440, 66, "second")
        f.text(180, 140, "careless reset", "t-second")


# Walk 1: the drive, one state at a time.
for n, (hot, words) in enumerate([("IDLE", "motors off, waiting"), ("DRIVING", "start was pressed: motors on"), ("ARRIVED", "near: motors off")], 1):
    f = Fig(640, 280)
    diagram(f, hot, [0, 1, 3][n - 1])
    f.text(320, 270, words, "dim")
    f.save(f"state-machines/drive-{n}")

# Figure: the whole diagram.
f = Fig(640, 270)
diagram(f, shown=6)
f.save("state-machines/diagram")

# Figure: the same rules as a table.
f = Fig(640, 260)
events = ["start", "near", "stop", "timeout", "reset"]
table = {"IDLE": ["DRIVING", "-", "-", "-", "-"], "DRIVING": ["-", "ARRIVED", "IDLE", "FAULT", "-"],
         "ARRIVED": ["-", "-", "-", "-", "IDLE"], "FAULT": ["-", "-", "-", "-", "IDLE"]}
for c, e in enumerate(events):
    f.text(160 + c * 100, 30, e, "t-accent")
for r, (name, row) in enumerate(table.items()):
    y = 48 + r * 44
    f.text(16, y + 24, name, "", "start")
    for c, v in enumerate(row):
        f.box(114 + c * 100, y, 92, 36, v, "", "box" if v == "-" else "soft")
f.text(320, 250, "a dash means: stay where you are", "dim")
f.save("state-machines/table")

# Walk 2: the timeout.
marks = [(0.0, True), (0.2, True), (0.4, True), (0.6, False), (0.8, False), (1.0, False)]
for n, (upto, words) in enumerate([(3, "readings arrive every 0.2 s"), (5, "silence, but not yet more than 0.5 s"), (6, "0.6 s of silence: the timeout fires")], 1):
    f = Fig(640, 160)
    f.line(40, 90, 600, 90, "axis")
    for t, got in marks[:upto]:
        x = 60 + t * 500
        f.circle(x, 90, 9, "fill-accent" if got else "box")
        f.text(x, 122, f"{t:.1f} s", "dim")
    if n >= 2:
        end = 60 + marks[upto - 1][0] * 500
        f.line(260, 56, end, 56, "line")
        f.line(260, 50, 260, 62); f.line(end, 50, end, 62)
        f.text((260 + end) / 2, 42, f"silent for {marks[upto - 1][0] - 0.4:.1f} s", "t-accent")
    f.text(320, 150, words, "dim")
    f.save(f"state-machines/timeout-{n}")

# Walk 3: fault and recovery.
for n, (hot, words) in enumerate([("DRIVING", "the readings stop"), ("FAULT", "motors off, and the fault is remembered"), ("IDLE", "a person presses reset"), ("DRIVING", "a person presses start")], 1):
    f = Fig(640, 130)
    names = ["DRIVING", "FAULT", "IDLE", "DRIVING"]
    chain(f, 24, [(s, "motors on" if s == "DRIVING" else "motors off") for s in names], (n - 1,))
    f.text(320, 116, words, "dim")
    f.save(f"state-machines/recover-{n}")

# Figure: the careless rule.
f = Fig(640, 270)
diagram(f, "FAULT", 6, careless=True)
f.save("state-machines/careless")

# Walk 4: asking the table a question.
for n, ways in enumerate([[("IDLE", "start")], [("IDLE", "start"), ("FAULT", "reset")]], 1):
    f = Fig(640, 170)
    f.box(440, 60, 160, 50, "DRIVING", "motors on", "soft")
    for i, (s, e) in enumerate(ways):
        y = 20 + i * 90
        f.box(40, y, 160, 46, s)
        f.arrow(200, y + 23, 440, 75 + i * 20, "second" if s == "FAULT" else "line")
        f.text(300, y + 14 if i == 0 else y + 30, e, "dim")
    f.save(f"state-machines/ways-{n}")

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

for n, (state, gap, motors) in enumerate([("IDLE", 80, "off"), ("DRIVING", 60, "on"), ("ARRIVED", 30, "off"), ("FAULT", 50, "off")], 1):
    f = Fig(640, 170)
    f.rect(220, 8, 200, 34, "soft"); f.text(320, 30, state)
    facing(f, gap, 130, note=f"motors {motors}")
    f.save(f"state-machines/robot-{n}")
