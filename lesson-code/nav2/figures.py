import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, chain
import _nav
from _flat import MAP

S, OX, OY = 24, 32, 8


def mid(cell):
    return OX + cell[0] * S + S / 2, OY + cell[1] * S + S / 2


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def flat(seen=(), radius=15, inflate=True, shade=True, boxes=(), path=(), words="", name=""):
    f = Fig(640, 16 * S + 44)
    costs = _nav.costmap(set(seen), radius, inflate)
    for r, line in enumerate(MAP):
        for c, m in enumerate(line):
            x, y = OX + c * S, OY + r * S
            if m == "#":
                f.rect(x, y, S, S, "box", 0)
                f.line(x + 4, y + S - 4, x + S - 4, y + 4, "line")
            elif shade and costs[c, r] >= 253:
                f.rect(x + 1, y + 1, S - 2, S - 2, "soft", 0)
            elif shade and costs[c, r]:
                f.circle(x + S / 2, y + S / 2, 1 + 5 * costs[c, r] / 252, "accent")
    for cell in boxes:
        x, y = mid(cell)
        f.rect(x - 8, y - 8, 16, 16, "second", 2)
    if len(path) > 1:
        f.path([mid(c) for c in path], "accent")
    for cell, label in ((_nav.START, "S"), (_nav.GOAL, "G")):
        x, y = mid(cell)
        if label == "S":
            robot(f, x, y, 0.75 * S)
        else:
            f.circle(x, y, 10, "box")
            f.text(x, y + 4, label)
    f.text(320, 16 * S + 32, words, "dim")
    f.save(f"nav2/{name}")


flat(inflate=False, words="filled: the robot's centre may not go here", name="cost-1")
flat(words="dots: allowed but dear, bigger near walls", name="cost-2")
flat(radius=30, words="radius set to 30 cm: the doorway has closed", name="cost-3")
path = _nav.navigate()["path"]
trip = _nav.navigate(box="open")["path"]
real = _nav.BOXES["open"]
flat(path=path[:12], boxes=real, words="the box is out of sight: the old plan stands", name="box-1")
flat(seen=real, path=path[:13], boxes=real, words="seen: the box goes into the costmap", name="box-2")
flat(seen=real, path=trip, boxes=real, words="replanned round it, and arrived", name="box-3")
ghost = _nav.BOXES["doorway"]
flat(seen=ghost, words="a remembered box fills the doorway: no path", name="ghost-1")
flat(words="recovery: clear the costmap", name="ghost-2")
flat(path=path, words="plan again, and drive", name="ghost-3")
flat(path=_nav.navigate(radius=5, inflate=False)["path"], radius=5, inflate=False,
     words="radius 5 cm and no inflation: the path cuts corners", name="scrape")

f = Fig(640, 340)
f.box(20, 20, 160, 56, "map server", "the saved map")
f.box(20, 120, 160, 56, "AMCL", "where am I?")
f.box(240, 20, 160, 56, "global costmap", "the whole flat")
f.box(240, 120, 160, 56, "planner server", "a path")
f.box(240, 220, 160, 56, "controller server", "speeds")
f.box(460, 120, 160, 56, "BT navigator", "decides", "soft")
f.box(460, 220, 160, 56, "behaviour server", "spin, back up, wait")
f.box(20, 220, 160, 56, "local costmap", "close by, fresh")
for a in ((180, 48, 240, 48), (100, 76, 100, 120), (320, 76, 320, 120), (460, 148, 400, 148), (460, 164, 400, 232), (540, 176, 540, 220), (180, 248, 240, 248)):
    f.arrow(*a, "line")
f.text(320, 318, "the main parts; sensor data and frames feed most of them", "dim")
f.save("nav2/stack")

f = Fig(640, 130)
chain(f, 40, [("unconfigured", "loaded"), ("inactive", "set up"), ("active", "working"), ("finalized", "shut down")], hot=(2,))
f.save("nav2/lifecycle")

flat(shade=False, words="1. the map server supplies the map", name="go-1")
flat(words="2. the costmap adds room for the robot", name="go-2")
flat(path=path, words="3. the planner finds a path through it", name="go-3")
