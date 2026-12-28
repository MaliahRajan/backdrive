"""The same cost, handed to SciPy's general minimiser, then given a timing."""
from math import atan2, pi, sqrt

from scipy.optimize import minimize

from path import GOAL, START, cost_and_slope, gap_along_line, guess, length

PIECES = 16


def as_path(numbers):
    return [START] + [(numbers[i], numbers[i + 1]) for i in range(0, len(numbers), 2)] + [GOAL]


def cost(numbers):
    value, slope = cost_and_slope(as_path(numbers), 1.0, 2.0)
    return value, [s for point in slope[1:-1] for s in point]


first = [c for point in guess("above", PIECES)[1:-1] for c in point]
answer = minimize(cost, first, jac=True, method="BFGS")
path = as_path([float(v) for v in answer.x])
print(f"rounds used {answer.nit}, cost {answer.fun:.0f}")
print(f"length {length(path):.0f} cm, room {gap_along_line(path):.1f} cm")

# Timing: a quintic along the whole length, then check what the wheels must do.
L = length(path) / 100                               # m
V, A, W = 0.20, 0.30, 0.16                           # limits: m/s, m/s2; wheel spacing in m
T = max(15 * L / (8 * V), sqrt(5.77 * L / A))
print(f"quintic time for {L:.2f} m: {T:.1f} s")

top_wheel = 0.0
heading = [atan2(b[1] - a[1], b[0] - a[0]) for a, b in zip(path, path[1:])]
travelled = 0.0
for i in range(1, len(path) - 1):
    before = sqrt((path[i][0] - path[i - 1][0]) ** 2 + (path[i][1] - path[i - 1][1]) ** 2) / 100
    after = sqrt((path[i + 1][0] - path[i][0]) ** 2 + (path[i + 1][1] - path[i][1]) ** 2) / 100
    travelled += before
    turn = (heading[i] - heading[i - 1] + pi) % (2 * pi) - pi
    curvature = turn / ((before + after) / 2)        # radians per metre
    low, high = 0.0, 1.0                             # find the time fraction at this distance
    for _ in range(40):
        u = (low + high) / 2
        if L * (10 * u**3 - 15 * u**4 + 6 * u**5) < travelled:
            low = u
        else:
            high = u
    speed = L * (30 * u**2 - 60 * u**3 + 30 * u**4) / T
    top_wheel = max(top_wheel, speed * (1 + abs(curvature) * W / 2))
print(f"fastest wheel on the way: {top_wheel:.2f} m/s (limit 0.30)")
