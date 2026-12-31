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


gap = load("01_gap.py")


def scene(f, hand_x, arm_x, words, cls="box"):
    """Top view of a desk: a person's hand on the right, the robot and its arm on the left."""
    f.rect(20, 20, 600, 150, "box")
    f.rect(60, 60, 90, 70, "soft")
    f.text(105, 99, "robot")
    f.line(150, 95, arm_x, 95, "line")
    f.circle(arm_x, 95, 9, "fill-accent")
    f.circle(hand_x, 95, 16, cls)
    f.text(hand_x, 140, "hand", "dim")
    f.text(320, 196, words, "dim")


for i, (hand, arm, words) in enumerate([
    (560, 220, "you planned: the hand stays at the far side"),
    (430, 270, "a hand reaches for a cup while the arm moves"),
    (310, 270, "the robot has stopped, and the hand keeps coming"),
    (300, 220, "the person leans in, thinking the robot is off"),
], 1):
    f = Fig(640, 210)
    scene(f, hand, arm, words)
    f.save(f"working-with-people/unplanned-{i}")

walk("working-with-people/signal", [("stopped", "no motion"), ("ready", "reset"), ("moving", "light on"), ("yield", "slow down")],
     ["Stopped. The person may reach in.",
      "Ready. Someone has deliberately reset it.",
      "Moving. A light or sound says so before and during.",
      "Someone is close. It slows or stops, and says why."])

p = Plot((0, 0.8), (0, 2), "robot speed (m/s)", "distance needed (m)", xticks=4)
for hand, cls, y in [(0.5, "line", 0), (1.0, "accent", 0), (1.6, "second", 0)]:
    pts = [(v / 100, gap.needed(v / 100, hand, 0.1)) for v in range(0, 81, 2)]
    p.series(pts, cls)
    p.label(0.62, gap.needed(0.62, hand, 0.1) + 0.09, f"hand {hand} m/s", anchor="end")
p.save("working-with-people/distance")
