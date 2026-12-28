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
walk("capstone/states", [("drive out", "10 s"), ("look", "camera"), ("grasp", "arm"), ("drive home", "10 s")],
     ["Drive to the place where the block should be.", "Look until the detector accepts a box.", "Reach and close the gripper.", "Drive back to the start."])
walk("capstone/check", [("grasp", "close"), ("check", "jaw width"), ("retry", "look again"), ("give up", "say so")],
     ["Close the jaws on what the camera chose.", "Measure the gap between the jaws. A block is 4 cm, a mug 7 cm.", "Wrong or empty: open, and try again while tries remain.", "No tries left: report failure honestly."])
walk("capstone/sim", [("toy", "this page"), ("physics", "simulator"), ("stand", "wheels up"), ("floor", "slowly")],
     ["The toy tests the order of steps and what to do on failure.", "A physics simulator adds contact, weight and sensor noise.", "Real hardware with the wheels off the ground finds wiring faults.", "Only then drive it, slowly, with a stop within reach."])

f = Fig(640, 170)
f.rect(20, 20, 600, 110, "box")
for x, t in [(80, "home"), (500, "block"), (560, "mug")]:
    f.circle(x, 70, 14, "soft")
    f.text(x, 110, t, "dim")
f.arrow(105, 55, 470, 55, "accent")
f.arrow(470, 90, 105, 90, "second")
f.text(290, 45, "out", "dim")
f.text(290, 108, "back", "dim")
f.text(320, 156, "the job: fetch the block, not the mug", "dim")
f.save("capstone/job")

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
