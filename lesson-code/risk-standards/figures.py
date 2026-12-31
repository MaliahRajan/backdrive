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


rank = load("01_rank.py")
walk("risk-standards/fix", [("remove", "no hazard"), ("replace", "smaller one"), ("engineer", "keep apart"), ("rules", "how to work")],
     ["Remove the hazard. Nothing left to go wrong.",
      "Replace it with something less harmful.",
      "Build a barrier, a limit or an interlock that works by itself.",
      "Rules, warnings and training come after, because people forget."])

f = Fig(640, 300)
for s in range(1, 5):
    for l in range(1, 5):
        x, y = 100 + (l - 1) * 110, 20 + (4 - s) * 55
        v = s * l
        f.rect(x, y, 104, 49, "soft" if v > 4 else "box", 6)
        f.text(x + 52, y + 30, v, "")
    f.text(80, 20 + (4 - s) * 55 + 30, s, "dim")
    f.text(152 + (s - 1) * 110, 258, s, "dim")
f.text(320, 284, "likelihood, 1 to 4", "dim")
f.text(20, 134, "severity", "dim", "start")
f.save("risk-standards/matrix")

f = Fig(640, 280)
names = [(n, s * l) for n, s, l in sorted(rank.hazards, key=rank.score, reverse=True)]
for i, (name, v) in enumerate(names):
    y = 16 + i * 44
    f.text(250, y + 20, name, "", "end")
    f.rect(264, y, v * 26, 30, "soft", 4)
    f.text(264 + v * 26 + 20, y + 20, v, "dim")
f.save("risk-standards/register")

# The desk robot, seen from the side, with each hazard of the register marked.
f = Fig(640, 320)
f.line(20, 250, 470, 250, "line").line(470, 250, 470, 305, "line")
f.rect(190, 196, 150, 34, "soft", 6)
for x in (215, 315):
    f.circle(x, 240, 10)
f.rect(202, 204, 52, 18, "box", 3).text(228, 217, "battery", "dim")
f.path([(254, 213), (286, 213), (300, 222)], "line")
f.path([(290, 196), (290, 140), (390, 112)], "accent")
f.line(390, 112, 414, 102, "line").line(390, 112, 414, 126, "line")
f.circle(530, 108, 30).circle(521, 102, 3, "fill-ink").line(530, 138, 530, 196, "line").line(530, 156, 486, 170, "line")
f.text(530, 66, "a person", "dim")
for x1, y1, x2, y2, tx, ty, words, anchor in [
    (340, 130, 320, 60, 320, 50, "arm swings into a face", "middle"),
    (410, 108, 430, 30, 430, 22, "gripper traps a finger", "middle"),
    (290, 160, 160, 110, 160, 100, "arm restarts by surprise", "middle"),
    (226, 204, 110, 160, 110, 150, "tool bridges the terminals", "middle"),
    (272, 213, 180, 282, 180, 298, "damaged wire after the fuse", "middle"),
    (330, 240, 410, 282, 410, 298, "base drives off the desk", "middle"),
]:
    f.line(x1, y1, x2, y2, "line dash")
    f.text(tx, ty, words)
f.save("risk-standards/robot")
