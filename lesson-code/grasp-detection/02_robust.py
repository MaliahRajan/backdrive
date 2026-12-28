"""A grasp is only as good as its neighbours: move it a little and count the successes."""
import sys
from importlib import import_module

sys.dont_write_bytecode = True   # leave no cache files behind
score = import_module("01_score").score


def nudged(x, y, angle):
    """Of 27 slightly moved copies (6 mm, 10 degrees), how many still hold?"""
    # A nudged copy is asked only "would it work?", so it needs no 5 mm of spare room.
    return [score(x + dx, y + dy, angle + da, 40, clear=0.1)[0]
            for dx in (-6, 0, 6) for dy in (-6, 0, 6) for da in (-10, 0, 10)].count("holds")


if __name__ == "__main__":
    for x, y, angle in [(30, 65, 0), (30, 85, 0), (30, 65, 20), (25, 45, 0)]:
        print(f"({x}, {y}) at {angle:2d} deg: own score {score(x, y, angle, 40)[1]:.2f}, "
              f"{nudged(x, y, angle)} of 27 nearby grasps hold")
