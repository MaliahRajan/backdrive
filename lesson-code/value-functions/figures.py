import contextlib
import importlib.util
import io
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig


def load(name):
    spec = importlib.util.spec_from_file_location("m" + name[:2], Path(__file__).with_name(name))
    mod = importlib.util.module_from_spec(spec)
    with contextlib.redirect_stdout(io.StringIO()):
        spec.loader.exec_module(mod)
    return mod


def row(f, y, words=None, hot=()):
    for p in range(7):
        x = 40 + p * 80
        f.rect(x, y, 68, 50, "soft" if p in hot else "box", 6)
        f.text(x + 34, y + 68, f"place {p}", "dim")
        if words and words[p]:
            f.text(x + 34, y + 30, words[p], "t-accent" if p in hot else "")


f = Fig(640, 180)
row(f, 80, ["+1", "", "", "", "", "", "+10"], (2,))
# The robot, standing over its starting place.
f.rect(216, 24, 36, 30, "soft", 6)
f.circle(226, 62, 7, "box"); f.circle(242, 62, 7, "box")
f.circle(234, 36, 3, "fill-ink")
f.text(262, 42, "robot starts here", "dim", "start")
f.text(74, 68, "ends here", "dim"); f.text(554, 68, "ends here", "dim")
f.save("value-functions/row")

stages = [(["end", "0", "0", "0", "0", "0", "end"], (), "before any sweep: nothing is known"),
          (["end", "0", "0", "0", "0", "10", "end"], (5,), "place 5 is one move from +10"),
          (["end", "0", "0", "0", "9", "10", "end"], (4,), "place 4: 0 now, then 0.9 × 10"),
          (["end", "6.56", "7.29", "8.1", "9", "10", "end"], (1, 2, 3), "the news spreads back to every place")]
for i, (words, hot, say) in enumerate(stages, 1):
    f = Fig(640, 160)
    row(f, 20, words, hot)
    f.text(320, 145, say, "dim")
    f.save(f"value-functions/sweep-{i}")

for i, (old, target, new, say) in enumerate([
    ("0", "?", "0", "old guess for (place 5, right)"),
    ("0", "10", "0", "the move pays +10 and the episode ends: target 10"),
    ("0", "10", "5", "move halfway: 0 + 0.5 × (10 − 0) = 5"),
    ("5", "10", "7.5", "the next visit: 5 + 0.5 × (10 − 5) = 7.5"),
], 1):
    f = Fig(640, 150)
    f.box(70, 30, 140, 64, "old value", old, "box")
    f.box(250, 30, 140, 64, "target", target, "soft" if i == 2 else "box")
    f.box(430, 30, 140, 64, "new value", new, "soft" if i > 2 else "box")
    f.arrow(212, 62, 248, 62); f.arrow(392, 62, 428, 62)
    f.text(320, 130, say, "dim")
    f.save(f"value-functions/update-{i}")

q = load("02_qlearn.py")
f = Fig(640, 210)
f.text(20, 24, "episodes out of 100 that reached +10", "dim", "start")
for k, eps in enumerate((0.0, 0.1, 0.5, 1.0)):
    found = q.learn(eps, 100)[1]
    y = 40 + k * 40
    f.text(130, y + 18, f"epsilon {eps:g}", "", "end")
    f.rect(145, y, max(2, found * 10), 28, "soft", 4)
    f.text(155 + max(2, found * 10), y + 19, str(found), "t-accent", "start")
f.save("value-functions/explore")

s = load("03_slip.py")
f = Fig(640, 210)
for p in range(1, 6):
    f.text(150 + p * 85, 24, f"place {p}", "dim")
for k, slip in enumerate((0.0, 0.1, 0.3)):
    y = 40 + k * 50
    f.text(150, y + 24, f"slip {slip:g}", "", "end")
    for p, v in enumerate(s.solve(slip)[1:6], 1):
        f.rect(115 + p * 85, y, 70, 38, "soft" if slip == 0 else "box", 5)
        f.text(150 + p * 85, y + 24, f"{v:.2f}", "")
f.text(320, 200, "best values: the slipperier the floor, the less each place is worth", "dim")
f.save("value-functions/slip")

for i, (title, cells, say) in enumerate([
    ("our row", "5 places × 2 actions = 10 numbers", "easy to fill by trying"),
    ("a stick: 100 angles × 100 speeds", "× 3 actions = 30,000 numbers", "still possible, though many are rarely visited"),
    ("a 12-joint robot: 10 levels for each angle", "10 to the power 12 states, before speeds", "no table can be filled; a network must estimate"),
], 1):
    f = Fig(640, 140)
    f.rect(60, 20, 520, 70, "soft" if i == 3 else "box")
    f.text(320, 48, title); f.text(320, 72, cells, "t-accent")
    f.text(320, 122, say, "dim")
    f.save(f"value-functions/growth-{i}")
