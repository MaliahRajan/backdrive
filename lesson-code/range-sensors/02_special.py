# Not every reading is a distance. ROS uses -inf, inf and nan to say why.
import math

LOW, HIGH = 0.02, 4.0     # m: the working range of this made-up sensor

def meaning(r):
    if math.isnan(r):
        return "faulty reading"
    if r == -math.inf:
        return "something too close to measure"
    if r == math.inf:
        return "nothing seen in range"
    if r < LOW or r > HIGH:
        return "outside the range: discard"
    return "a distance"

for r in [0.83, math.inf, -math.inf, math.nan, 5.2]:
    print(f"{r!s:>5}  {meaning(r)}")

readings = [0.80, 0.82, math.inf, 0.81]
good = [r for r in readings if LOW <= r <= HIGH]
print(f"\nmean of everything: {sum(readings) / len(readings)}")
print(f"mean of real distances: {sum(good) / len(good):.2f} m from {len(good)} of {len(readings)}")
