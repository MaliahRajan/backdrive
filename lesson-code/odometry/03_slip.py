import sys
import importlib
import math
import random

sys.dont_write_bytecode = True          # leave no cache files beside the programs
square = importlib.import_module("02_square").square


def ends(slip_size, runs=1000, seed=1):
    """Drive the calibrated square many times on a floor where wheels slip."""
    rng = random.Random(seed)
    points = []
    for _ in range(runs):
        slips = [(abs(rng.gauss(0, slip_size)), abs(rng.gauss(0, slip_size))) for _ in range(8)]
        x, y, _ = square(0.1625, 0.004, slips=slips)[-1]
        points.append((100 * x, 100 * y))
    return points


if __name__ == "__main__":
    print("typical slip   typical miss   worst miss")
    for size in [0.002, 0.01, 0.03]:
        d = [math.hypot(x, y) for x, y in ends(size)]
        typical = math.sqrt(sum(v * v for v in d) / len(d))
        print(f"{size * 100:8.1f} %  {typical:10.1f} cm  {max(d):9.1f} cm")
