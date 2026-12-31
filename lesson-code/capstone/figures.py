import sys, importlib.util
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain


def load(name):
    spec = importlib.util.spec_from_file_location("m", Path(__file__).with_name(name))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def walk(name, items, words, y=40):
    for i, say in enumerate(words):
        f = Fig(640, 140)
        chain(f, y, items, (i,), h=56)
        f.text(320, 124, say, "dim")
        f.save(f"{name}-{i + 1}")


m = load("01_mission.py")
walk("capstone/check", [("grasp", "close"), ("check", "jaw width"), ("retry", "look again"), ("give up", "say so")],
     ["Close the jaws on what the camera chose.", "Measure the gap between the jaws. A block is 4 cm, a mug 7 cm.", "Wrong or empty: open, and try again while tries remain.", "No tries left: report failure honestly."])

walk("capstone/sim", [("toy", "this page"), ("physics", "simulator"), ("stand", "wheels up"), ("floor", "slowly")],
     ["The toy tests the order of steps and what to do on failure.", "A physics simulator adds contact, weight and sensor noise.", "Real hardware with the wheels off the ground finds wiring faults.", "Only then drive it, slowly, with a stop within reach."])



def thing(f, kind, x, y):
    if kind == "block":
        f.rect(x - 11, y - 22, 22, 22, "soft", 3)
    else:
        f.rect(x - 14, y - 36, 28, 36, "box", 4).path([(x + 14, y - 28), (x + 24, y - 20), (x + 14, y - 10)], "line")


def robot(f, x, arm, holding=False):
    f.rect(x - 45, 112, 90, 34, "soft", 6)
    for dx in (-25, 25):
        f.circle(x + dx, 154, 12)
    f.path([(x, 112)] + arm, "accent")
    gx, gy = arm[-1]
    f.line(gx - 14, gy, gx + 14, gy, "line").line(gx - 14, gy, gx - 14, gy + 16, "line").line(gx + 14, gy, gx + 14, gy + 16, "line")
    if holding:
        thing(f, "block", gx, gy + 24)


for i, (x, arm, holding, words) in enumerate([
    (170, [(170, 80), (200, 72)], False, "drive out, arm tucked in"),
    (360, [(360, 66), (385, 54)], False, "stop and look: which box is the block?"),
    (420, [(455, 60), (500, 134)], False, "reach down and close on it"),
    (170, [(170, 80), (212, 70)], True, "carry it home"),
], 1):
    f = Fig(640, 210)
    f.line(20, 166, 620, 166, "line")
    f.line(90, 166, 90, 60, "line dash").text(90, 50, "home", "dim")
    if not holding:
        thing(f, "block", 500, 166)
        f.text(500, 184, "block", "dim")
    thing(f, "mug", 575, 166)
    f.text(575, 184, "mug", "dim")
    robot(f, x, arm, holding)
    f.text(320, 202, words, "dim")
    f.save(f"capstone/trip-{i}")

f = Fig(640, 250)
rows = [("first attempt", {}), ("no grasp check", dict(check="none")), ("retries, width check", dict(retries=3, check="width")),
        ("fussier detector", dict(retries=3, check="width", threshold=0.8)), ("and a home marker", dict(retries=3, check="width", threshold=0.8, marker=True))]
f.text(330, 20, "done (filled) and wrong (outline), out of 20", "dim")
for i, (name, kw) in enumerate(rows):
    count, _ = m.run(**kw)
    y = 36 + i * 42
    f.text(190, y + 19, name, "", "end")
    f.rect(206, y, count["done"] * 17, 28, "soft", 3)
    f.rect(206 + count["done"] * 17, y, count["wrong"] * 17, 28, "box", 3)
    f.text(610, y + 19, f'{count["done"]} / {count["wrong"]}', "dim", "end")
f.save("capstone/results")
