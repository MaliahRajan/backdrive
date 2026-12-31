import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
import _bt


def tree_figure(node, statuses, words, name):
    """Draw a tree as an indented list. statuses maps a row number to a result."""
    rows = []

    def walk(n, depth, parent):
        rows.append((n, depth, parent))
        me = len(rows) - 1
        for child in getattr(n, "children", []):
            walk(child, depth + 1, me)

    walk(node, 0, None)
    f = Fig(640, len(rows) * 32 + 40)
    for i, (n, depth, parent) in enumerate(rows):
        x, y = 40 + depth * 56, 20 + i * 32
        if parent is not None:
            px, py = 40 + rows[parent][1] * 56 + 14, 20 + parent * 32
            f.path([(px, py + 12), (px, y), (x, y)], "axis")
        if hasattr(n, "children"):
            label = ("sequence" if n.go_on == _bt.SUCCESS else "fallback") + (" (reactive)" if n.reactive else "")
        else:
            label = n.name
        status = statuses.get(i, "")
        f.rect(x, y - 12, 200, 24, "soft" if status == "RUNNING" else "box", 6)
        f.text(x + 10, y + 4, label, "", "start")
        if status:
            f.text(x + 214, y + 4, status, "t-second" if status == "FAILURE" else "t-accent", "start")
    f.text(320, len(rows) * 32 + 32, words, "dim")
    f.save(f"behaviour-trees/{name}")


# Rows: 0 root, 1 battery sequence, 2 low?, 3 dock, 4 deliver fallback, 5 drive, 6 sequence, 7 clear, 8 drive
tree = _bt.build()
tree_figure(tree, {}, "the delivery tree", "tree")
R, S, F = _bt.RUNNING, _bt.SUCCESS, _bt.FAILURE
tree_figure(tree, {0: R, 1: F, 2: F, 4: R, 5: R}, "battery fine: the check fails, so deliver runs", "tick-1")
tree_figure(tree, {0: R, 1: F, 2: F, 4: R, 5: F, 6: R, 7: R}, "way blocked: drive fails, so the fallback tries the next child", "tick-2")
tree_figure(tree, {0: R, 1: F, 2: F, 4: R, 6: R, 7: S, 8: R}, "way cleared: the second drive takes over", "tick-3")
tree_figure(tree, {0: R, 1: R, 2: S, 3: R}, "battery low: the first branch takes over and docks", "tick-4")

# The two rules as rows of results.
for n, (kind, results, words) in enumerate([
        ("sequence", [S, S, F], "a sequence stops at the first failure"),
        ("sequence", [S, R, ""], "or at the first child still running"),
        ("fallback", [F, F, S], "a fallback stops at the first success"),
        ("fallback", [F, R, ""], "or at the first child still running")], 1):
    f = Fig(640, 190)
    result = next((r for r in results if r != (S if kind == "sequence" else F)), S if kind == "sequence" else F)
    f.box(230, 10, 180, 44, kind, f"returns {result}", "soft")
    for i, r in enumerate(results):
        x = 60 + i * 190
        f.line(320, 54, x + 70, 100, "axis")
        f.box(x, 100, 140, 44, f"child {i + 1}", r or "not ticked")
    f.text(320, 176, words, "dim")
    f.save(f"behaviour-trees/rules-{n}")

# Distance against ticks for the three trees.
from svg import Plot
for n, count in enumerate((1, 2, 3), 1):
    p = Plot((0, 14), (0, 6), "ticks", "metres driven", h=300, xticks=7, yticks=6)
    cases = [("reactive, battery first", {}, "accent", (8.4, 1.4, "t-accent")),
             ("memory", {"reactive": False}, "second", (9, 3.45, "t-second")),
             ("delivery first", {"battery_first": False}, "line dash", (7, 5.5, "dim"))]
    for label, options, cls, (lx, ly, lcls) in cases[:count]:
        pts = [(0, 0)]
        for k in range(1, 15):
            events = "TTB" + "T" * max(0, k - 2) if k > 2 else "T" * k
            world = _bt.run(_bt.build(**options), events)[0]
            pts.append((k, world.distance + {"accent": 0, "second": 0, "line dash": 0.12}[cls]))
        p.series(pts, cls)
        if label == "delivery first":
            p.label(lx, ly, "delivery first: also goes flat", lcls)
        elif label == "memory":
            p.label(lx, ly, "memory: flat at 4 m", lcls)
        else:
            p.label(lx, ly, "reactive: docks, then arrives", lcls)
    p.save(f"behaviour-trees/battery-{n}")

f = Fig(640, 150)
from svg import chain
chain(f, 40, [("tick", "from the top"), ("children", "left to right"), ("result", "goes up")], hot=(0,))
f.path([(540, 96), (540, 130), (100, 130), (100, 96)], "line dash")
f.text(320, 122, "again, many times a second", "dim")
f.save("behaviour-trees/loop")

# The delivery robot, side view: the charger behind it, a chair in the doorway and the kitchen beyond.
f = Fig(640, 230)
f.line(30, 180, 610, 180, "axis")
f.rect(40, 120, 26, 60, "box", 4)
f.text(53, 108, "charger", "dim")
f.rect(150, 118, 100, 44, "soft", 8)
for x in (170, 230):
    f.circle(x, 166, 14, "box")
f.rect(176, 100, 48, 18, "box", 3)
f.rect(180, 104, 10, 10, "fill-accent", 0)
f.text(200, 90, "battery low", "dim")
f.line(340, 40, 340, 180, "line"); f.line(440, 40, 440, 180, "line"); f.line(340, 40, 440, 40, "line")
f.text(390, 28, "doorway", "dim")
f.path([(370, 180), (370, 140), (410, 140), (410, 180)], "second")
f.path([(370, 140), (370, 100)], "second")
f.text(390, 90, "chair", "t-second")
f.rect(520, 120, 80, 10, "box", 2)
f.line(532, 130, 532, 180); f.line(588, 130, 588, 180)
f.text(560, 108, "kitchen", "dim")
f.text(320, 218, "a delivery robot with two things going wrong", "dim")
f.save("behaviour-trees/robot")
