import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

stages = [("working folder", "files you edit"), ("staging area", "picked for next"), ("repository", "saved commits")]
for n, (hot, words) in enumerate([(0, "you edit drive.py"), (1, "git add copies it to the staging area"), (2, "git commit saves what is staged")], 1):
    f = Fig(640, 120)
    chain(f, 24, stages, (hot,))
    f.text(320, 108, words, "dim")
    f.save(f"git-basics/stages-{n}")


def graph(commits, links, tags, hot=None, h=220):
    f = Fig(640, h)
    for a, b in links:
        f.line(*commits[a][:2], *commits[b][:2])
    for name, (x, y, label) in commits.items():
        f.circle(x, y, 16, "soft" if name == hot else "box")
        f.text(x, y + 4, name)
        f.text(x, y + 36, label, "dim")
    for x, y, s in tags:
        f.text(x, y, s, "t-accent")
    return f


A, B, C = (100, 70, "20 cm/s"), (250, 70, "35 cm/s"), (400, 70, "slow stop")
graph({"A": A}, [], [(100, 36, "main")], "A", 130).save("git-basics/log-1")
graph({"A": A, "B": B}, [("A", "B")], [(250, 36, "main")], "B", 130).save("git-basics/log-2")
graph({"A": A, "B": B, "C": C}, [("A", "B"), ("B", "C")], [(400, 36, "main")], "C", 130).save("git-basics/log-3")

graph({"A": A, "B": B}, [("A", "B")], [(250, 36, "main, try")]).save("git-basics/branch-1")
graph({"A": A, "B": B, "D": (400, 170, "stop rule")}, [("A", "B"), ("B", "D")], [(250, 36, "main"), (400, 140, "try")], "D").save("git-basics/branch-2")
graph({"A": A, "B": B, "D": (400, 170, "stop rule"), "E": (400, 70, "new notes")}, [("A", "B"), ("B", "D"), ("B", "E")], [(400, 36, "main"), (400, 140, "try")], "E").save("git-basics/branch-3")
graph({"A": A, "B": B, "D": (400, 170, "stop rule"), "E": (400, 70, "new notes"), "M": (540, 70, "both")},
      [("A", "B"), ("B", "D"), ("B", "E"), ("E", "M"), ("D", "M")], [(540, 36, "main"), (400, 140, "try")], "M").save("git-basics/branch-4")

graph({"A": A, "B": (250, 70, "90 cm/s"), "C": (400, 70, "20 cm/s again")}, [("A", "B"), ("B", "C")], [(400, 36, "main")], "C", 130).save("git-basics/revert")

f = Fig(640, 190)
for i, (title, body, hot) in enumerate([("commit message", "Stop earlier: 30 to 40 cm", True), ("changed line", "- STOP_AT_CM = 30", False), ("changed line", "+ STOP_AT_CM = 40", False)]):
    f.text(30, 40 + i * 56, title, "dim", "start")
    f.box(190, 18 + i * 56, 420, 36, body, "", "soft" if hot else "box")
f.save("git-basics/diff")

for n, (hot, words) in enumerate([(0, "an edit that was never added: git restore throws it away"), (1, "staged: git restore --staged takes it out again"), (2, "committed: git revert adds a commit that undoes it")], 1):
    f = Fig(640, 120)
    chain(f, 24, stages, (hot,))
    f.text(320, 108, words, "dim")
    f.save(f"git-basics/undo-{n}")

def robot(f, x, y):
    """A two-wheeled robot seen from the side. x is its front and y the ground."""
    f.rect(x - 70, y - 52, 70, 38, "soft"); f.circle(x - 54, y - 11, 11); f.circle(x - 16, y - 11, 11)
    f.circle(x - 7, y - 40, 5, "fill-accent")


def facing(f, gap, y, wall=560, note=""):
    """The robot `gap` cm short of a wall, drawn at 4 units to the cm."""
    x = wall - gap * 4
    robot(f, x, y)
    f.line(wall, y - 78, wall, y, "line"); f.text(wall + 30, y - 30, "wall", "dim")
    f.line(20, y, 620, y, "axis")
    if gap:
        f.line(x, y - 40, wall, y - 40, "line dash"); f.text((x + wall) / 2, y - 48, f"{gap:g} cm", "t-accent")
    if note:
        f.text(320, y + 24, note, "dim")

f = Fig(640, 220)
for y, gap, name in [(90, 30, "Tuesday, saved: stops short"), (196, 0, "Wednesday, edited: hits the wall")]:
    facing(f, gap, y)
    f.text(40, y - 62, name, "", "start")
f.save("git-basics/versions")
