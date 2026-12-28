import sys
from math import cos, radians, sin
from pathlib import Path
here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "vectors"))
sys.path.insert(0, str(here))
from _view import View
from _tree import TREE, to_root

sys.dont_write_bytecode = True


def place(name):
    T = to_root(TREE, name)
    return (float(T[0, 2]), float(T[1, 2])), (float(T[0, 0]), float(T[1, 0])), (float(T[0, 1]), float(T[1, 1]))


def frame(f, name, size=0.05):
    o, x, y = place(name) if name != "table" else ((0, 0), (1, 0), (0, 1))
    f.vec(o, (o[0] + size * x[0], o[1] + size * x[1]), "accent")
    f.vec(o, (o[0] + size * y[0], o[1] + size * y[1]), "second")


E_ = place("fore")[0]
H_ = (E_[0], E_[1] + 0.15)
# Walk: the frames on the table.
for i in range(1, 5):
    f = View(150, 310, 700)
    f.seg((0, 0), E_).seg(E_, H_).dot((0, 0), 6, "box").dot(E_, 5, "box")
    frame(f, "table")
    lines = [("table: the root", "")]
    f.at((0, 0), "table, upper", -12, 26, "dim")
    if i >= 2:
        frame(f, "upper")
        frame(f, "fore")
        f.at(E_, "fore", 34, 6, "dim")
        lines.append(("upper and fore ride on the arm", ""))
    if i >= 3:
        frame(f, "camera")
        f.at(place("camera")[0], "camera", -34, -6, "dim")
        lines.append(("camera is fixed to the table", ""))
    if i >= 4:
        frame(f, "cup", 0.04)
        f.at(place("cup")[0], "cup", -26, 4, "dim")
        f.seg(place("camera")[0], place("cup")[0], "line dash")
        lines.append(("cup: reported by the camera", ""))
    f.notes(390, lines)
    f.save(f"frame-trees/frames-{i}")

# Tree drawings.
BOX = {"table": (260, 20), "upper": (100, 110), "fore": (100, 200), "camera": (420, 110), "cup": (420, 200)}


def tree(f, hot=(), labels=True):
    for child, (parent, _) in TREE.items():
        a, b = BOX[parent], BOX[child]
        f.arrow(a[0] + 60, a[1] + 42, b[0] + 60, b[1] - 3, "accent" if child in hot else "line")
    for name, (x, y) in BOX.items():
        f.box(x, y, 120, 40, name, "", "soft" if name in hot else "box")


f = View(0, 0, 1, 640, 260)
tree(f)
f.text(320, 255, "each arrow runs from parent to child and stores one transform", "dim")
f.save("frame-trees/tree")

steps = [((), "want: cup as seen from fore"), (("fore",), "up from fore: use the inverse"), (("fore", "upper"), "up to table: inverse again"), (("fore", "upper", "camera", "cup"), "down to cup: use as stored")]
for i, (hot, say) in enumerate(steps, 1):
    f = View(0, 0, 1, 640, 280)
    tree(f, hot)
    f.text(320, 270, say, "t-accent")
    f.save(f"frame-trees/path-{i}")

f = View(0, 0, 1, 640, 190)
items = ["fore  upper", "upper  table", "table  camera", "camera  cup"]
for i, s in enumerate(items):
    f.box(20 + i * 156, 40, 132, 44, s)
    if i:
        f.text(8 + i * 156, 110, "match", "t-accent")
        f.line(8 + i * 156, 88, 8 + i * 156, 94, "accent")
f.text(320, 24, "T to-from, written left to right", "dim")
f.text(320, 160, "neighbouring names cancel, leaving: fore  cup", "")
f.save("frame-trees/names")

for i, say in enumerate(["old: the elbow edge was not updated", "cut: camera has no parent", "loop: table made a child of fore"], 1):
    f = View(0, 0, 1, 640, 290)
    if i == 2:
        for child, (parent, _) in TREE.items():
            if child != "camera":
                a, b = BOX[parent], BOX[child]
                f.arrow(a[0] + 60, a[1] + 42, b[0] + 60, b[1] - 3)
        for name, (x, y) in BOX.items():
            f.box(x, y, 120, 40, name, "", "soft" if name in ("camera", "cup") else "box")
    else:
        tree(f, ("fore",) if i == 1 else ())
    if i == 3:
        f.path([(98, 220), (40, 220), (40, 40), (256, 40)], "second")
        f.path([(248, 35), (258, 40), (248, 45)], "second")
    f.text(320, 280, say, "t-accent")
    f.save(f"frame-trees/faults-{i}")
