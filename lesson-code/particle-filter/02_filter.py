import sys
import importlib
import random

sys.dont_write_bytecode = True          # leave no cache files beside the programs
first = importlib.import_module("01_weights")
CORRIDOR, at_door = first.CORRIDOR, first.at_door
likelihood, resample = first.likelihood, first.resample

STEP = 0.5             # the robot is told to drive this far, m
MOTION_SD = 0.05       # and really drives this far, give or take, m


def near(particles, truth, reach=0.5):
    """The share of particles within `reach` of the truth, going round the loop."""
    count = 0
    for x in particles:
        gap = abs(x - truth) % CORRIDOR
        if min(gap, CORRIDOR - gap) <= reach:
            count += 1
    return count / len(particles)


def step(particles, truth, rng, fresh=0.0):
    """Drive once, look once. fresh is the share replaced by random guesses."""
    truth = (truth + STEP + rng.gauss(0, MOTION_SD)) % CORRIDOR
    says_door = at_door(truth) if rng.random() < 0.9 else not at_door(truth)
    moved = [(x + STEP + rng.gauss(0, MOTION_SD)) % CORRIDOR for x in particles]
    weights = [likelihood(x, says_door) for x in moved]
    particles = resample(moved, weights, rng.random())
    for k in range(len(particles)):
        if rng.random() < fresh:
            particles[k] = rng.uniform(0, CORRIDOR)
    return particles, truth, says_door


if __name__ == "__main__":
    rng = random.Random(4)
    particles = [rng.uniform(0, CORRIDOR) for _ in range(200)]
    truth = 0.0
    print("step  truth  reads     share within 0.5 m")
    for i in range(1, 31):
        particles, truth, says = step(particles, truth, rng)
        if i % 3 == 0:
            print(f"{i:4d}  {truth:5.2f}  {'door' if says else 'no door':8s}  {near(particles, truth):6.2f}")
