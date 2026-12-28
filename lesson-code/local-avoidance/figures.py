import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
from room import MAP
from dwa import BAG, SCENES, WALLS, drive, judge, window

K = 100


def P(p):
    return (80 + p[0] * K, 326 - p[1] * K)


def flat(words, bag=True, path=None):
    f = Fig(640, 350)
    for r, line in enumerate(MAP):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(80 + c * 20, 6 + r * 20, 20, 20, "fill-ink", 0)
    if bag:
        x, y = P((BAG[0], BAG[1] + BAG[2]))
        f.rect(x, y, BAG[2] * K, BAG[2] * K, "soft", 0)
    if path:
        f.path([P(p) for p in path], "line dash")
    f.text(320, 344, words, "dim")
    return f


def robot(f, p, label=None):
    f.circle(*P(p), 15)
    f.circle(*P(p), 2.5, "fill-ink")


door = SCENES["doorway"]

# The map's plan and what is really there.
for n, (bag, words) in enumerate(((False, "the map shows a clear run through the doorway"),
                                  (True, "today there is a bag on the floor, which no map shows")), 1):
    f = flat(words, bag, [door["start"], door["goal"]])
    robot(f, door["start"])
    f.circle(*P(door["goal"]), 6, "fill-accent")
    f.save(f"local-avoidance/surprise-{n}")

# Close-up of one decision.
M, ORIGIN = 640, (1.05, 1.5)


def Q(p):
    return (150 + (p[0] - ORIGIN[0]) * M, 160 - (p[1] - ORIGIN[1]) * M)


def close(words):
    f = Fig(640, 320)
    f.rect(*Q((BAG[0], BAG[1] + BAG[2])), BAG[2] * M, BAG[2] * M, "soft", 0)
    f.text(Q((1.7, 1.5))[0], Q((1.7, 1.5))[1] + 4, "bag")
    f.text(320, 312, words, "dim")
    return f


pose = (1.17, 1.5, 0.0)
judged = [(v, w) + judge(pose, v, w, door["goal"], WALLS + [BAG], 1.5, 1.0, 1.0, 1.0) for v, w in window(0.2, 0.0)]
best = max((j for j in judged if j[2] is not None), key=lambda j: j[2])
for n, words in enumerate(("33 pairs of speeds, each followed for 1.5 s (the robot's centre is shown)",
                           "rejected pairs, dashed: the body would touch the bag",
                           f"the best of the rest: {best[0]:.2f} m/s, {best[1]:.2f} rad/s"), 1):
    f = close(words)
    for v, w, score, arc in judged:
        cls = "line"
        if n > 1 and score is None:
            cls = "line dash"
        elif n == 3:
            cls = "axis"
        f.path([Q((pose[0], pose[1]))] + [Q(p) for p in arc], cls)
    if n == 3:
        f.path([Q((pose[0], pose[1]))] + [Q(p) for p in best[3]], "accent")
    f.circle(*Q(pose[:2]), 7, "fill-ink")
    f.text(Q(pose[:2])[0] - 14, Q(pose[:2])[1] + 4, "robot", "dim", "end")
    f.save(f"local-avoidance/choice-{n}")

# The window on the speed plane.
f = Fig(640, 300)
X = lambda w: 320 + w * 120
Y = lambda v: 250 - v * 800
f.line(X(-2), Y(0), X(2), Y(0)); f.line(X(0), Y(0), X(0), Y(0.27))
f.rect(X(-2), Y(0.25), 480, 200, "line dash", 0)
f.rect(X(-0.4), Y(0.25), X(0.4) - X(-0.4), Y(0.15) - Y(0.25), "soft", 0)
for v, w in window(0.2, 0.0):
    f.circle(X(w), Y(v), 3, "fill-ink")
f.circle(X(0), Y(0.2), 6, "fill-accent")
for w in (-2, -1, 1, 2):
    f.text(X(w), 268, w, "dim")
f.text(X(0), 268, "0", "dim")
for v in (0.1, 0.2):
    f.text(X(-2) - 10, Y(v) + 4, f"{v} m/s", "dim", "end")
f.text(320, 290, "turn rate, rad/s", "dim")
f.text(X(0.55), Y(0.19), "the window: reachable in 0.1 s", "dim", "start")
f.text(320, 34, "dashed: every pair the motors can ever do. Blue dot: the speeds now", "dim")
f.save("local-avoidance/window")

# Horizon too short.
run = drive("doorway", guided=True, horizon=0.2)
f = flat("horizon 0.2 s: it sees the bag too late to stop", path=door["path"])
f.path([P(p) for p in run["trail"]], "accent")
robot(f, run["trail"][-1])
f.save("local-avoidance/short")

# The desk: trapped, then guided.
desk = SCENES["desk"]
for n, (guided, words) in enumerate(((False, "aiming at the goal: into the U, and stuck"),
                                     (True, "following a planned path (dashed): round the desk")), 1):
    run = drive("desk", guided=guided, horizon=1.0)
    f = flat(words, False, desk["path"] if guided else None)
    f.path([P(p) for p in run["trail"]], "accent")
    robot(f, run["trail"][-1])
    f.circle(*P(desk["goal"]), 6, "fill-accent")
    f.text(P(desk["goal"])[0], P(desk["goal"])[1] - 10, "goal", "dim")
    f.save(f"local-avoidance/trap-{n}")
