import sys, runpy, contextlib, io
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot, chain

with contextlib.redirect_stdout(io.StringIO()):
    m = runpy.run_path(str(HERE / "02_corridor.py"))
DOORS, look, move = m["DOORS"], m["look"], m["move"]


def bars(f, belief, y=150, height=110, x0=40, hot=None, doors=True):
    f.line(x0 - 10, y, x0 + 500, y, "axis")
    for i, b in enumerate(belief):
        x = x0 + i * 50
        f.rect(x, round(y - b * height, 1), 40, round(max(b * height, 0.5), 1), "soft", 2)
        f.text(x + 20, y - b * height - 7, f"{b:.2f}", "dim")
        f.text(x + 20, y + 18, i + 1)
        if doors and DOORS[i]:
            f.text(x + 20, y + 36, "door", "t-accent")


# The corridor itself
f = Fig(640, 150)
f.line(30, 100, 560, 100, "line")
for i, door in enumerate(DOORS):
    x = 40 + i * 50
    f.rect(x, 40, 40, 60, "soft" if door else "box", 2)
    f.text(x + 20, 75, "door" if door else "wall")
    f.text(x + 20, 120, i + 1)
f.text(300, 143, "a looped corridor: after place 10 comes place 1 again", "dim")
f.save("bayes/corridor")

# Counting 1000 looks
f = Fig(640, 250)
f.box(230, 12, 180, 50, "1000 looks")
f.box(70, 100, 180, 50, "300 at a door")
f.box(390, 100, 180, 50, "700 at a wall")
f.arrow(290, 64, 180, 96); f.arrow(350, 64, 460, 96)
for x, name, note, cls in [(15, "270 say door", "90% of 300", "soft"), (170, "30 say none", "", "box"),
                           (320, "140 say door", "20% of 700", "soft"), (475, "560 say none", "", "box")]:
    f.box(x, 190, 150, 50, name, note, cls)
f.arrow(130, 152, 90, 186); f.arrow(190, 152, 240, 186); f.arrow(450, 152, 400, 186); f.arrow(510, 152, 550, 186)
f.save("bayes/counting")

# One update, step by step: prior, likelihood, product, posterior
prior = [0.1] * 10
like = [0.9 if d else 0.2 for d in DOORS]
prod = [p * l for p, l in zip(prior, like)]
post = [p / sum(prod) for p in prod]
for k, (values, words, scale) in enumerate([(prior, "prior: every place 0.10", 110), (like, "likelihood of “door” at each place", 110),
                                            (prod, "prior × likelihood: total 0.41", 500), (post, "divide by 0.41: the posterior", 500)], 1):
    f = Fig(640, 210)
    f.text(290, 22, words, "t-accent")
    bars(f, values, height=scale if scale == 110 else 450)
    f.save(f"bayes/update-{k}")

belief = post
moved = move(belief)
f = Fig(640, 210)
f.text(290, 22, "before the move", "dim"); bars(f, belief, height=300); f.save("bayes/move-1")
f = Fig(640, 210)
f.text(290, 22, "after moving one place: shifted and a little blurred", "dim"); bars(f, moved, height=300); f.save("bayes/move-2")
f = Fig(640, 210)
f.text(290, 22, "after five moves with no look", "dim")
b = belief
for _ in range(5):
    b = move(b)
bars(f, b, height=300); f.save("bayes/move-3")

f = Fig(640, 110)
chain(f, 26, [("look", "multiply, rescale"), ("belief", "a number per place"), ("move", "shift and blur"), ("belief", "a number per place")], hot=(1, 3))
f.text(320, 102, "then look again: the last belief is the next prior", "dim")
f.save("bayes/loop")

# Certainty trap
f = Fig(640, 230)
f.text(290, 20, "the robot is at place 3 and the filter is sure of it", "dim")
bars(f, [0, 0, 1, 0, 0, 0, 0, 0, 0, 0], y=170, height=110)
f.save("bayes/trap-1")
f = Fig(640, 230)
f.text(290, 20, "a model with mistakes hears “door” and stays at place 3", "dim")
bars(f, [0, 0, 1, 0, 0, 0, 0, 0, 0, 0], y=170, height=110)
f.save("bayes/trap-2")
f = Fig(640, 230)
f.text(290, 20, "a “never wrong” model gets every product 0", "t-second")
bars(f, [0] * 10, y=170, height=110)
f.save("bayes/trap-3")

# Ruling places out and sharing the probability again
for k, (values, words) in enumerate([([0.1] * 10, "no information: 0.10 each, total 1"),
                                      ([0 if d else 0.1 for d in DOORS], "the doors are ruled out: total only 0.70"),
                                      ([0 if d else 1 / 7 for d in DOORS], "divided by 0.70: total 1 again")], 1):
    f = Fig(640, 210)
    f.text(290, 22, words, "t-accent")
    bars(f, values, height=450)
    f.save(f"bayes/share-{k}")


def side_robot(f, x, floor, cls="soft"):
    f.rect(x - 34, floor - 50, 68, 34, cls)
    f.circle(x - 18, floor - 11, 11)
    f.circle(x + 18, floor - 11, 11)

f = Fig(640, 210)
f.line(20, 170, 620, 170, "axis")
for i in range(5):
    x = 60 + 130 * i
    if i in (0, 1, 4):
        f.rect(x - 24, 40, 48, 130, "box", 2)
        f.circle(x + 14, 108, 3, "fill-ink")
    f.text(x, 30, f"place {i + 1}", "dim")
side_robot(f, 320, 170)
f.arrow(360, 140, 410, 140, "accent")
f.text(320, 198, "the robot sees only one thing: is there a door beside me?", "dim")
f.save("bayes/robot")
