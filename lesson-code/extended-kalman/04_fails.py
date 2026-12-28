import sys
import importlib
import math

sys.dont_write_bytecode = True          # leave no cache files beside the programs
run = importlib.import_module("03_filter").run
miss = importlib.import_module("03_filter").miss


def typical_miss(**settings):
    """Typical miss over the second half of the lap, over 50 different runs."""
    squares = []
    for seed in range(50):
        for row in run(seed=seed, **settings)[31:]:
            squares.append(miss(row) ** 2)
    return math.sqrt(sum(squares) / len(squares))


if __name__ == "__main__":
    print("typical miss in cm over the second half of the lap")
    print(f"no posts (prediction only)  {typical_miss(posts=0):7.1f}")
    print(f"one post                    {typical_miss(posts=1):7.1f}")
    print(f"two posts                   {typical_miss(posts=2):7.1f}")
    print(f"one post, no angle wrap     {typical_miss(posts=1, wrapping=False):7.1f}")
    for error in [30, 90, 150]:
        one = typical_miss(posts=1, heading_error=error)
        two = typical_miss(posts=2, heading_error=error)
        print(f"start heading {error:3d} deg out: one post {one:7.1f}, two posts {two:7.1f}")
