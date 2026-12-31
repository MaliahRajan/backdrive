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


tick = load("01_tick.py")
f = Fig(640, 170)
chain(f, 16, [("app, pad", "intents"), ("robotd", "safety"), ("motor bus", ""), ("servos", "")], (1,))
for x, name, note in [(80, "configd", "wifi"), (245, "updaterd", "releases"), (410, "btd", "bluetooth")]:
    f.box(x, 100, 150, 50, name, note)
f.text(320, 92, "these three run without robotd", "dim")
f.save("microduck/services")

walk("microduck/update", [("download", "verified"), ("switch", "new release"), ("health", "checked"), ("keep", "or go back")],
     ["The update service fetches and verifies a release.", "It points the robot at the new folder.", "It asks whether the robot is healthy.", "If not, it points back at the previous folder."])

walk("microduck/release", [("simulation", "no hardware"), ("stand", "feet clear"), ("floor", "soft, clear"), ("daily use", "watched")],
     ["Try the change against a simulated body.", "On a stand, a mistake waves legs in the air.", "On the floor, over something soft, with room around.", "Keep a way back to the last version that worked."])

# A sketch to name the parts. It is not the real design or its real shape.
f = Fig(640, 320)
f.line(140, 290, 500, 290, "line")
for hip, foot in [(280, 262), (340, 362)]:
    knee = (hip + foot) / 2 + 14
    f.path([(hip, 196), (knee, 240), (foot, 288), (foot + 26, 288)], "line")
    f.circle(hip, 196, 8, "soft").circle(knee, 240, 8, "soft")
f.rect(240, 110, 150, 86, "box", 32)
f.rect(262, 132, 54, 34, "soft", 4)
f.rect(330, 136, 30, 26, "box", 4)
f.path([(372, 122), (410, 74)], "line")
f.circle(428, 60, 32).circle(438, 50, 6, "fill-ink")
f.path([(458, 58), (508, 70), (456, 80)], "accent")
for x1, y1, x2, y2, tx, ty, words, anchor in [
    (262, 149, 180, 130, 174, 134, "computer", "end"),
    (345, 162, 190, 200, 184, 204, "IMU: feels the tilt", "end"),
    (280, 196, 190, 252, 184, 256, "servos at the joints", "end"),
    (444, 46, 500, 24, 520, 16, "camera and depth sensor", "middle"),
    (500, 72, 520, 110, 520, 128, "beak that can grip", "middle"),
]:
    f.line(x1, y1, x2, y2, "line dash")
    f.text(tx, ty, words, "", anchor)
f.text(320, 312, "about 25 cm tall, about 800 g. A sketch, not the real design.", "dim")
f.save("microduck/duck")

f = Fig(640, 190)
for row, policy in enumerate([2.0, 30.0]):
    y = 46 + row * 70
    x = 40.0
    f.text(40, y - 10, f"policy takes {policy:.0f} ms", "dim", "start")
    for name, ms in tick.STAGES:
        w = (policy if name == "run policy" else ms) * 14
        f.rect(x, y, round(w, 1), 30, "soft" if name == "run policy" else "box", 2)
        x += w
f.line(320, 24, 320, 156, "line dash")
f.text(320, 176, "20 ms budget", "dim")
f.text(620, 176, "filled: the policy", "dim", "end")
f.save("microduck/budget")
