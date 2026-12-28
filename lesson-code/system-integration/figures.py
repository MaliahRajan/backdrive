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


joins = load("01_joins.py")
walk("system-integration/message", [("camera", "sees cup"), ("message", "200"), ("arm code", "reads it"), ("arm", "moves")],
     ["The camera finds the cup, 200 mm ahead of itself.",
      "The message carries a bare number. No unit, no frame, no time.",
      "The arm code reads it as metres from its own base.",
      "The arm is asked to reach 200 metres. It cannot."])

walk("system-integration/order", [("camera", "real"), ("check", "add 1st"), ("arm", "stand-in"), ("base", "stopped")],
     ["Start with one real part and check what it sends.",
      "Add the checks at the boundary before trusting anything.",
      "Let a stand-in play the arm, which only prints its target.",
      "Keep the base still. Then change one thing at a time."])

walk("system-integration/start", [("power", "motors off"), ("programs", "started"), ("checks", "all pass"), ("enable", "a person")],
     ["Power the computer with the motors unable to move.",
      "Start the programs. Some take longer than others.",
      "Wait until each one reports that it is ready.",
      "Only then does a person allow motion."])

f = Fig(640, 190)
chain(f, 20, [("camera", "mm, camera frame"), ("planner", "m, arm frame"), ("arm", "radians")])
f.text(320, 112, "each arrow is a join: units, frame, time and meaning must agree", "dim")
chain(f, 126, [("test camera", "passes"), ("test planner", "passes"), ("test arm", "passes")], h=50)
f.save("system-integration/joins")

p = Plot((0, 1.0), (0, 0.5), "age of the reading (s)", "arm target (m), units fixed", xticks=5, yticks=5)
for frame, cls, name, at in [(False, "accent", "no frame offset", (0.98, 0.25)), (True, "second", "with offset", (0.6, 0.39))]:
    p.series([(a / 20, joins.camera(a / 20, 0.1) / 1000 + (0.1 if frame else 0)) for a in range(21)], cls)
    p.label(*at, name, anchor="end")
p.hline(joins.TRUE)
p.label(0.06, joins.TRUE - 0.025, "true distance 0.30 m", "dim")
p.save("system-integration/stale")

walk("system-integration/age", [("image taken", "0.0 s"), ("processed", "0.6 s"), ("sent", "0.7 s"), ("used", "1.0 s")],
     ["The camera takes the picture. This is the moment the reading is about.", "The detector finishes. The robot has moved since the picture.", "The message leaves. Stamping it now would hide the 0.7 s.", "The arm code uses it. The world is one second newer than the number."])
