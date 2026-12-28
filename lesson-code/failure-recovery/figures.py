import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig, Plot, chain
from _jobs import shift

# Figure: success of a chain of steps.
p = Plot((0, 10), (0, 120), "number of steps in the job", "jobs that succeed (%)", xticks=5, yticks=6)
for each, cls in [(0.99, "accent"), (0.95, "second"), (0.90, "line dash")]:
    p.series([(n, 100 * each ** n) for n in range(11)], cls)
p.label(10, 93, "99% per step", "t-accent", "end")
p.label(10, 64, "95%", "t-second", "end")
p.label(10, 27, "90%", "dim", "end")
p.save("failure-recovery/chain")

# Walk: three ways of noticing.
for i, (words, hot) in enumerate([("a sensor says the thing did not happen", 0), ("the arm is not where the plan says it should be", 1),
                                  ("nothing has happened for too long", 2)], 1):
    f = Fig(640, 170)
    for j, (title, note) in enumerate([("check", "jaw width, camera"), ("tolerance", "planned against real"), ("timeout", "a time limit")]):
        f.box(40 + j * 200, 30, 160, 70, title, note, "soft" if j == hot else "box")
    f.text(320, 150, words, "dim")
    f.save(f"failure-recovery/notice-{i}")

# Walk: the recovery ladder.
steps = [("retry", "same action"), ("look again", "new position"), ("ask for help", "stop and hold")]
for i, words in enumerate(["a one-off slip: try again", "the same miss twice: change something first", "the limit is reached: stop, hold, and call a person"], 1):
    f = Fig(640, 170)
    chain(f, 40, steps, (i - 1,))
    f.text(320, 150, words, "dim")
    f.save(f"failure-recovery/ladder-{i}")

# Figure: what 200 jobs come to under four policies.
rows = [("no checks", ("none", "stop", 0)), ("checks, stop", ("both", "stop", 0)), ("retry same, 5", ("both", "same", 5)), ("look again, 2", ("both", "look", 2))]
f = Fig(640, 250)
for i, (name, policy) in enumerate(rows):
    c = shift(*policy)
    y = 24 + i * 50
    f.text(150, y + 19, name, "", "end")
    x = 165
    for key, cls in [("placed", "box"), ("help", "soft"), ("false done", "fill-ink")]:
        if c[key]:
            f.rect(x, y, c[key] * 2.2, 28, cls, 0)
            x += c[key] * 2.2
f.rect(165, 222, 16, 14, "box", 0); f.text(188, 234, "placed", "dim", "start")
f.rect(280, 222, 16, 14, "soft", 0); f.text(303, 234, "asked for help", "dim", "start")
f.rect(440, 222, 16, 14, "fill-ink", 0); f.text(463, 234, "false done", "dim", "start")
f.save("failure-recovery/policies")

# Walk: letting go or holding after a failure.
for i, (words, open_, low) in enumerate([("a fault while holding: the box is high up", False, False),
                                        ("opening now would drop it", True, False),
                                        ("holding still keeps it until a person decides", False, False),
                                        ("lower to a known safe place, then open", True, True)], 1):
    f = Fig(640, 240)
    f.line(100, 200, 540, 200, "line")
    jy = 110 if low else 40
    by = jy + 40 if not (i == 2) else 140
    f.rect(290, by, 60, 50, "soft", 2)
    gap = 84 if open_ else 62
    for s in (-1, 1):
        f.rect(320 + s * gap / 2 - (10 if s < 0 else 0), jy, 10, 80, "box", 3)
    f.line(320 - gap / 2 - 10, jy, 320 + gap / 2 + 10, jy, "line")
    if i == 2:
        f.arrow(420, 110, 420, 190, "second")
        f.text(434, 150, "falls", "t-second", "start")
    f.text(320, 228, words, "dim")
    f.save(f"failure-recovery/hold-{i}")
