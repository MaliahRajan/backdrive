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
walk("microduck/body", [("computer", "RK3566"), ("servo bus", "one wire"), ("servos", "fifteen"), ("sensors", "IMU, camera")],
     ["A small computer runs every program.", "It talks to the motors over a shared bus.", "Fifteen servos move the legs, head and beak.", "Sensors report how the body is tilted and what is ahead."])
walk("microduck/update", [("download", "verified"), ("switch", "new release"), ("health", "checked"), ("keep", "or go back")],
     ["The update service fetches and verifies a release.", "It points the robot at the new folder.", "It asks whether the robot is healthy.", "If not, it points back at the previous folder."])
walk("microduck/release", [("simulation", "no hardware"), ("stand", "feet clear"), ("floor", "soft, clear"), ("daily use", "watched")],
     ["Try the change against a simulated body.", "On a stand, a mistake waves legs in the air.", "On the floor, over something soft, with room around.", "Keep a way back to the last version that worked."])

f = Fig(640, 170)
chain(f, 16, [("app, pad", "intents"), ("robotd", "safety"), ("motor bus", ""), ("servos", "")], (1,))
for x, name, note in [(80, "configd", "wifi"), (245, "updaterd", "releases"), (410, "btd", "bluetooth")]:
    f.box(x, 100, 150, 50, name, note)
f.text(320, 92, "these three run without robotd", "dim")
f.save("microduck/services")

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
