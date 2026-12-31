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

p = Plot((0, 1.0), (0, 0.5), "age of the reading (s)", "arm target (m), units fixed", xticks=5, yticks=5)
for frame, cls, name, at in [(False, "accent", "no frame offset", (0.98, 0.25)), (True, "second", "with offset", (0.6, 0.39))]:
    p.series([(a / 20, joins.camera(a / 20, 0.1) / 1000 + (0.1 if frame else 0)) for a in range(21)], cls)
    p.label(*at, name, anchor="end")
p.hline(joins.TRUE)
p.label(0.06, joins.TRUE - 0.025, "true distance 0.30 m", "dim")
p.save("system-integration/stale")

# The arm, the camera and the cup from the side, to scale: 1000 px to the metre.
f = Fig(640, 280)
X = lambda m: 120 + m * 1000
cam, cup = joins.CAMERA_AHEAD, joins.TRUE
f.line(20, 170, 620, 170, "line")
f.rect(80, 132, 80, 38, "soft", 6)
f.path([(120, 132), (175, 70), (260, 96)], "accent").circle(260, 96, 9, "fill-accent")
f.text(175, 54, "arm", "")
f.rect(X(cam) - 18, 140, 36, 30, "box", 4).circle(X(cam) + 8, 155, 6, "fill-ink")
f.text(X(cam), 128, "camera", "")
f.rect(X(cup) - 20, 122, 40, 48, "box", 4).path([(X(cup) + 20, 134), (X(cup) + 34, 146), (X(cup) + 20, 158)], "line")
f.text(X(cup), 110, "cup", "")
for a, b, y, words, cls in [(0, cam, 198, f"{cam:.2f} m", "line"), (cam, cup, 198, f"camera says {round((cup - cam) * 1000)} (mm)", "second"),
                            (0, cup, 244, f"the arm needs {cup:.2f} m", "accent")]:
    f.arrow(X(a) + 2, y, X(b) - 2, y, cls).arrow(X(b) - 2, y, X(a) + 2, y, cls)
    f.text((X(a) + X(b)) / 2, y + 20, words, "dim")
f.save("system-integration/bench")
