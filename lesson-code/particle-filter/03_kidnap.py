import sys
import importlib
import random

sys.dont_write_bytecode = True          # leave no cache files beside the programs
filt = importlib.import_module("02_filter")
CORRIDOR = filt.CORRIDOR


def trial(n, fresh, seed, kidnap_at=30, steps=60):
    """Run once. Returns the share near the truth just before the move and at the end."""
    rng = random.Random(seed)
    particles = [rng.uniform(0, CORRIDOR) for _ in range(n)]
    truth, before = 0.0, 0.0
    for i in range(1, steps + 1):
        if i == kidnap_at + 1:
            truth = (truth + 4.3) % CORRIDOR        # picked up and put down elsewhere
        particles, truth, _ = filt.step(particles, truth, rng, fresh)
        if i == kidnap_at:
            before = filt.near(particles, truth)
    return before, filt.near(particles, truth)


if __name__ == "__main__":
    print("particles  fresh  found before the move  found 30 steps after")
    for n, fresh in [(10, 0.0), (100, 0.0), (1000, 0.0), (100, 0.05), (1000, 0.05)]:
        runs = [trial(n, fresh, seed) for seed in range(100)]
        found = sum(b > 0.5 for b, _ in runs)
        again = sum(a > 0.5 for _, a in runs)
        print(f"{n:9d}  {fresh * 100:4.0f} %  {found:10d} of 100  {again:14d} of 100")
