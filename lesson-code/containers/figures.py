import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

HERE = Path(__file__).parent
N = "containers"

f = Fig(640, 230)
for x, head, rows in [(20, "virtual machines", ["app + own operating system", "app + own operating system"]), (330, "containers", ["app + its files", "app + its files"])]:
    f.text(x + 145, 24, head, "t-accent")
    for k, row in enumerate(rows):
        f.rect(x + k * 6, 40 + k * 46, 278, 38, "soft", 6)
        f.text(x + 145, 64 + k * 46, row)
f.rect(20, 140, 290, 38); f.text(165, 164, "virtual hardware")
f.rect(330, 140, 290, 38); f.text(475, 164, "one shared kernel")
f.rect(20, 184, 600, 34); f.text(320, 206, "the real computer and its own system", "dim")
f.save(f"{N}/vm")

for i, words in enumerate(["you write the recipe", "docker build turns it into an image", "docker run makes a container from the image", "a second run makes a second container from the same image"], 1):
    f = Fig(640, 200)
    f.box(20, 60, 160, 60, "Dockerfile", "a recipe", "soft" if i == 1 else "box")
    if i >= 2:
        f.arrow(182, 90, 232, 90); f.box(236, 60, 160, 60, "image", "read only", "soft" if i == 2 else "box")
    if i >= 3:
        f.arrow(398, 82, 448, 50); f.box(452, 20, 170, 60, "container 1", "running", "soft" if i == 3 else "box")
    if i >= 4:
        f.arrow(398, 98, 448, 130); f.box(452, 100, 170, 60, "container 2", "running", "soft")
    f.text(320, 188, words, "dim")
    f.save(f"{N}/build-{i}")

steps = ["FROM python:3.13-slim", "WORKDIR /app", "ENV LOG_DIR=/app", "COPY wall.py .", 'CMD ["python3", "wall.py"]']
says = ["start from an image that already has Python", "make /app the current folder", "set a variable inside the image", "copy your program into the image", "note what to run when a container starts"]
for i in range(1, 6):
    f = Fig(640, 250)
    for k, line in enumerate(steps):
        f.rect(130, 10 + k * 42, 380, 34, "soft" if k == i - 1 else "box", 5)
        f.text(320, 32 + k * 42, line)
    f.text(320, 240, says[i - 1], "dim")
    f.save(f"{N}/lines-{i}")

f = Fig(640, 190)
for x, head, rows in [(20, "copy everything first", [("FROM", False), ("COPY everything", True), ("RUN install", True)]), (330, "copy the list first", [("FROM", False), ("COPY needs.txt", False), ("RUN install", False), ("COPY wall.py", True)])]:
    f.text(x + 145, 20, head, "t-accent")
    for k, (name, again) in enumerate(rows):
        f.rect(x, 30 + k * 34, 290, 28, "soft" if again else "box", 4)
        f.text(x + 145, 49 + k * 34, f"{name}: {'again' if again else 'reused'}")
f.text(320, 184, "after editing wall.py", "dim")
f.save(f"{N}/cache")

for i, (own, vol, words) in enumerate([("line 1", "", "a container writes into its own layer"), ("", "", "remove the container and its layer goes with it"), ("", "line 1", "with a volume, the line is written outside the container"), ("", "line 1", "remove the container: the volume stays")], 1):
    f = Fig(640, 210)
    f.box(30, 120, 280, 50, "image", "read only, unchanged")
    if i in (1, 3):
        f.box(30, 40, 280, 66, "container layer", own or "no log here", "soft")
    else:
        f.rect(30, 40, 280, 66, "line dash"); f.text(170, 78, "container removed", "dim")
    if i >= 3:
        f.box(400, 40, 200, 66, "volume", vol, "soft")
        if i == 3:
            f.arrow(312, 72, 396, 72, "accent")
    f.text(320, 198, words)
    f.save(f"{N}/data-{i}")

for i in range(1, 5):
    f = Fig(640, 150)
    chain(f, 24, [("motor board", "USB cable"), ("host", "/dev/ttyUSB0"), ("--device", "hands it in"), ("container", "can use it")], (i - 1,))
    f.text(320, 124, "a container sees no device that you have not passed to it", "dim")
    f.save(f"{N}/device-{i}")

for i, words in enumerate(["the image holds a copy of the file from build time", "you edit the file on your computer", "a new container still has the old copy", "build again, and the next container has the new one"], 1):
    f = Fig(640, 150)
    old, new = "default 30", "default 40"
    for x, head, value, hot in [(20, "your file", old if i == 1 else new, i == 2), (232, "image", new if i == 4 else old, i in (1, 4)), (444, "new container", new if i == 4 else old, i == 3)]:
        f.box(x, 30, 176, 60, head, value, "soft" if hot else "box")
    f.text(320, 130, words)
    f.save(f"{N}/stale-{i}")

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

f = Fig(640, 190)
f.rect(50, 50, 170, 90, "box"); f.path([(30, 152), (240, 152)], "line"); f.text(135, 176, "your laptop", "dim")
robot(f, 540, 152); f.text(505, 176, "the robot", "dim")
for x, y in [(90, 76), (462, 50)]:
    f.rect(x, y, 90, 44, "soft", 4); f.text(x + 45, y + 27, "image")
f.arrow(240, 90, 440, 76, "accent"); f.text(340, 66, "copy it across", "dim")
f.save("containers/ship")
