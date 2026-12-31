import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, Plot
from path import GOAL, REACH, START, TABLE, cost_and_slope, descend, gap_along_line, gap_at_points, guess, length

K = 2.4


def P(p):
    return (320 + (p[0] - 120) * K, 150 + (p[1] - 100) * K)


def scene(words, h=330):
    f = Fig(640, h)
    f.circle(*P(TABLE), REACH * K, "soft")
    f.rect(P((80, 80))[0], P((80, 80))[1], 60 * K, 40 * K, "box", 4)
    f.text(P(TABLE)[0], P(TABLE)[1] + 30, "table", "dim")
    f.text(320, h - 8, words, "dim")
    return f


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def draw(f, path, cls="accent", dots=True):
    f.path([P(p) for p in path], cls)
    if dots:
        for p in path:
            f.circle(*P(p), 3.5, "fill-ink")
    robot(f, *P(START), 15 * K)
    f.text(P(START)[0] - 15 * K - 6, P(START)[1] + 4, "S", "", "end")
    f.text(P(GOAL)[0] + 12, P(GOAL)[1] + 4, "G", "", "start")


# The scene, with what each part of the cost cares about.
f = scene("the shaded circle is where the centre of the robot may not go")
draw(f, guess("above", 8))
f.save("trajectory-optimisation/scene")

# Steps of descent.
for i, rounds in enumerate((0, 5, 20, 2000), 1):
    path, _ = descend(guess("above", 16), rounds=rounds)
    cost, _ = cost_and_slope(path, 1.0, 2.0)
    f = scene(f"after {rounds} steps: cost {cost:.0f}, length {length(path):.0f} cm")
    draw(f, path)
    f.save(f"trajectory-optimisation/descent-{i}")

# Three first guesses.
for i, kind in enumerate(("above", "below", "straight"), 1):
    first = guess(kind, 16)
    path, _ = descend(first)
    f = scene(f"first guess {kind} (dashed), and where it ends up")
    f.path([P(p) for p in first], "line dash")
    draw(f, path)
    f.save(f"trajectory-optimisation/guesses-{i}")

# Too few waypoints.
for i, pieces in enumerate((4, 8, 16), 1):
    path, _ = descend(guess("above", pieces), rounds=5000)
    a, b = gap_at_points(path), gap_along_line(path)
    f = scene(f"{pieces} pieces. Room at waypoints {a:.1f} cm, along the line {b:.1f} cm")
    draw(f, path)
    f.save(f"trajectory-optimisation/pieces-{i}")

# Weight against room.
rows = [(w, gap_along_line(descend(guess("above", 16), weight=w, rounds=5000)[0])) for w in (0.1, 0.25, 0.5, 1, 2, 4, 6, 8)]
p = Plot((0, 8), (-20, 10), "weight of the obstacle term", "room along the line (cm)", xticks=4, yticks=3)
p.hline(0)
p.series(rows)
for x, y in rows:
    p.circle(p.X(x), p.Y(y), 4, "fill-accent")
p.save("trajectory-optimisation/weight")

# The push from the obstacle term.
f = Fig(640, 290)
f.circle(320, 150, 130, "soft")
f.text(320, 184, "grown table", "dim")
f.circle(320, 150, 4, "fill-ink")
f.text(320, 168, "centre", "dim")
for x, y in ((260, 90), (320, 45), (400, 110)):
    dx, dy = x - 320, y - 150
    d = (dx * dx + dy * dy) ** 0.5
    depth = 140 - d
    f.arrow(x, y, x + dx / d * depth, y + dy / d * depth, "second")
    f.circle(x, y, 5, "fill-ink")
f.text(470, 60, "the deeper a waypoint,", "dim", "start")
f.text(470, 78, "the harder it is pushed,", "dim", "start")
f.text(444, 96, "straight out from the centre", "dim", "start")
f.save("trajectory-optimisation/push")

# Timing the finished path.
path, _ = descend(guess("above", 16))
L = length(path)


def along(s):
    for a, b in zip(path, path[1:]):
        d = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5
        if s <= d:
            return (a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d)
        s -= d
    return path[-1]


T = 15 * (L / 100) / (8 * 0.2)
for i, words in enumerate(("the finished path: where to go, but not when",
                           "marks at equal distances: a robot that starts at full speed",
                           f"marks at equal times, {T / 12:.1f} s apart, with a quintic over {T:.1f} s"), 1):
    f = scene(words)
    draw(f, path, dots=False)
    if i > 1:
        for k in range(13):
            u = k / 12
            s = u if i == 2 else 10 * u**3 - 15 * u**4 + 6 * u**5
            f.circle(*P(along(s * L)), 4.5, "fill-ink")
    f.save(f"trajectory-optimisation/timing-{i}")
