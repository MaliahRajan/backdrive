# Walk from one pose to another in small steps and check every step on the way.
import math

L1, L2 = 0.10, 0.08
SHOULDER, CLEAR = 0.12, 0.01


def lowest(q1, q2):
    a, b = math.radians(q1), math.radians(q1 + q2)
    elbow = L1 * math.sin(a)
    tip = elbow + L2 * math.sin(b)
    return SHOULDER + min(elbow, tip)


def check(start, goal, steps=50):
    for i in range(steps + 1):
        f = i / steps
        q1 = start[0] + f * (goal[0] - start[0])
        q2 = start[1] + f * (goal[1] - start[1])
        if lowest(q1, q2) < CLEAR:
            return f"stop: too low at step {i} of {steps}, q1 {q1:.0f}, q2 {q2:.0f}"
    return "path is clear"


print("up to forward:", check((90, 0), (20, 30)))
print("forward low to back low:", check((-30, 60), (-90, -30)))
