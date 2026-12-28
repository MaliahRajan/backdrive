# Which behaviour does a reward pay for? Try them all and take the highest return.
GOAL, WALL, DT, STEPS = 2.0, 3.0, 0.25, 40     # metres, metres, seconds, steps (10 s)
SPEEDS = {"stand still": 0, "walk slowly": 0.25, "walk": 0.5, "walk fast": 1.0}
TIPS_OVER = {"sprint": 3, "throw itself over": 1}       # the step on which it falls

def speed(name, t, x):
    if name in SPEEDS:                               # drive to the goal, then stop
        return SPEEDS[name] if x < GOAL - 1e-9 else 0
    if name == "shuffle":                            # half a metre forwards, half back
        return 1.0 if t % 4 < 2 else -1.0
    if name == "drive to the wall":
        return 1.0
    return 2.0

def episode(name, progress, weight, at_goal, effort, living, fall_penalty):
    x, total = 0.0, 0.0
    for t in range(STEPS):
        v = speed(name, t, x)
        new = min(WALL, x + v * DT)
        gain = abs(GOAL - x) - abs(GOAL - new) if progress == "closer" else max(0.0, new - x)
        total += weight * gain - effort * v * v
        x = new
        if TIPS_OVER.get(name) == t + 1:
            return total - fall_penalty               # the episode ends here
        total += living
        if v == 0 and abs(x - GOAL) < 0.05:
            total += at_goal
    return total

NAMES = list(SPEEDS) + ["shuffle", "drive to the wall", "sprint", "throw itself over"]
DESIGNS = [
    ("only an effort penalty",            ("closer", 0, 0, 0.1, 0, 0)),
    ("plus progress towards the goal",    ("closer", 1, 0, 0.1, 0, 0)),
    ("pay forward movement only",         ("forward", 5, 0, 0.1, 0, 0)),
    ("plus a penalty for each second",    ("closer", 1, 0, 0.1, -1, 0)),
    ("plus a fall penalty and a goal",    ("closer", 1, 1, 0.1, -1, 10)),
]
for label, design in DESIGNS:
    scores = {n: episode(n, *design) for n in NAMES}
    best = max(scores, key=scores.get)
    print(f"{label:32}  best: {best:18} return {scores[best]:6.1f}")
