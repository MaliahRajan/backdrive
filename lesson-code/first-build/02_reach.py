# Where the elbow and tip are, from the two joint angles.
import math

L1, L2 = 100, 80      # mm
SHOULDER = 120        # shoulder height above the table, mm


def positions(q1, q2):
    a, b = math.radians(q1), math.radians(q1 + q2)
    elbow = (L1 * math.cos(a), L1 * math.sin(a))
    tip = (elbow[0] + L2 * math.cos(b), elbow[1] + L2 * math.sin(b))
    return elbow, tip


for q1, q2 in [(90, 0), (0, 0), (45, -90), (-45, -45), (-90, 0)]:
    elbow, tip = positions(q1, q2)
    lowest = SHOULDER + min(elbow[1], tip[1])
    warn = "HITS THE TABLE" if lowest < 10 else ""
    print(f"q1 {q1:4}  q2 {q2:4}  tip out {tip[0]:6.1f}  up {tip[1]:6.1f}  lowest {lowest:6.1f}  {warn}")
