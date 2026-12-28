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
walk("risk-standards/when", [("normal work", "doing the job"), ("set up", "teaching it"), ("fault", "gone wrong"), ("repair", "hands inside")],
     ["Normal work: what can reach a person while it does its job?",
      "Setting up: someone stands close and moves it on purpose.",
      "A fault: a sensor lies, a cable drops, the program stops.",
      "Repair and cleaning: hands are inside, so power must be off and stay off."])

walk("risk-standards/fix", [("remove", "no hazard"), ("replace", "smaller one"), ("engineer", "keep apart"), ("rules", "how to work")],
     ["Remove the hazard. Nothing left to go wrong.",
      "Replace it with something less harmful.",
      "Build a barrier, a limit or an interlock that works by itself.",
      "Rules, warnings and training come after, because people forget."])

walk("risk-standards/loop", [("list", "hazards"), ("score", "rank"), ("reduce", "worst first"), ("check", "again")],
     ["List what can hurt.", "Score each one and sort.", "Change the design, starting at the top.", "Score again, and test that the measure works."])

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

walk("risk-standards/sort", [("wire", "4 x 3 = 12"), ("terminals", "4 x 3 = 12"), ("face", "3 x 3 = 9"), ("desk edge", "3 x 3 = 9"), ("restart", "3 x 3 = 9"), ("finger", "2 x 4 = 8")],
     ["Start at the top: the highest score, and severity 4 as well.", "Also 12. A fuse does not help here.", "A tie of three at 9 starts. Use judgement on the order.", "The second 9.", "The third 9. Do all three before moving down.", "Still above the limit of 4, so it is not finished either."])
