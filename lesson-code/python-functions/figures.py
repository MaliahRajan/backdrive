import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

for n, (hot, inside, back) in enumerate([("caller", ["", ""], ""), ("fn", ["gap_cm = 25", "limit_cm = 30"], ""),
                                          ("fn", ["25 <= 30", "True"], ""), ("caller", ["", ""], "True")], 1):
    f = Fig(640, 170)
    f.rect(20, 40, 220, 80, "soft" if hot == "caller" else "box")
    f.text(130, 72, "the caller"); f.text(130, 98, "must_stop(25)" if not back else "gets True", "t-accent")
    f.rect(400, 40, 220, 80, "soft" if hot == "fn" else "box")
    f.text(510, 62, "must_stop"); f.text(510, 88, inside[0], "dim"); f.text(510, 108, inside[1], "dim")
    if n == 2:
        f.arrow(244, 66, 396, 66, "accent"); f.text(320, 56, "25")
    if n == 4:
        f.arrow(396, 96, 244, 96, "accent"); f.text(320, 86, "True")
    f.save(f"python-functions/call-{n}")

f = Fig(640, 200)
f.rect(20, 14, 600, 172, "box"); f.text(40, 40, "outside any function", "dim", "start")
f.box(50, 70, 220, 44, "speed_cm_s = 20")
f.rect(330, 56, 260, 108, "soft"); f.text(460, 80, "inside half_speed()", "dim")
f.box(350, 96, 220, 44, "speed_cm_s = 10")
f.save("python-functions/scope")

values = [80, 55, 90, 40]
closest = values[0]
for n, v in enumerate(values, 1):
    closest = min(closest, v)
    f = Fig(640, 140)
    for k, item in enumerate(values):
        f.box(120 + k * 104, 30, 88, 44, item, "", "soft" if k == n - 1 else "box")
        f.text(164 + k * 104, 94, f"index {k}", "dim")
    f.text(320, 128, f"closest so far: {closest}", "t-accent")
    f.save(f"python-functions/closest-{n}")

f = Fig(640, 230)
f.text(30, 46, "list", "", "start")
for k, v in enumerate([100, 90, 80]):
    f.box(150 + k * 90, 20, 80, 40, v); f.text(190 + k * 90, 76, str(k), "dim")
f.text(30, 120, "tuple", "", "start")
f.box(150, 96, 80, 40, 40); f.box(240, 96, 80, 40, 25); f.text(340, 121, "(x, y)", "dim", "start")
f.text(30, 190, "dictionary", "", "start")
for k, (key, v) in enumerate([("name", '"Pip"'), ("limit_cm", 30)]):
    x = 150 + k * 230
    f.box(x, 168, 90, 40, key, "", "soft"); f.arrow(x + 92, 188, x + 118, 188, head=5); f.box(x + 120, 168, 70, 40, v)
f.save("python-functions/shapes")

for n in range(1, 5):
    f = Fig(640, 220)
    f.rect(20, 20, 220, 180, "box"); f.text(130, 46, "05_import.py")
    f.text(130, 90, "import wall_tools", "dim"); f.text(130, 130, "wall_tools.drive(…)", "t-accent" if n == 4 else "dim")
    f.rect(360, 20, 260, 180, "soft" if n == 1 else "box"); f.text(490, 46, "wall_tools.py")
    f.box(380, 62, 220, 36, "def must_stop", "", "soft" if n == 2 else "box")
    f.box(380, 106, 220, 36, "def drive", "", "soft" if n in (2, 4) else "box")
    f.box(380, 150, 220, 36, "self test: skipped" if n >= 3 else "self test", "", "soft" if n == 3 else "box")
    if n == 4:
        f.arrow(244, 125, 374, 125, "accent")
    f.save(f"python-functions/import-{n}")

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

for n, gap in enumerate([80, 40, 25], 1):
    f = Fig(640, 170)
    f.rect(170, 8, 300, 34, "soft" if gap <= 30 else "box"); f.text(320, 30, f"must_stop({gap}) is {gap <= 30}")
    facing(f, gap, 140, note="stop" if gap <= 30 else "keep driving")
    f.save(f"python-functions/ask-{n}")
