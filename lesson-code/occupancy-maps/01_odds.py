import math


def log_odds(p):
    return math.log(p / (1 - p))


def probability(l):
    return 1 - 1 / (1 + math.exp(l))


HIT = log_odds(0.7)   # a beam ended in the cell
MISS = log_odds(0.4)  # a beam passed through it
print(f"one hit adds {HIT:+.3f}, one pass adds {MISS:+.3f}")

for name, step in (("hits", HIT), ("passes", MISS)):
    l = 0.0
    print(f"after {name}:", end="")
    for n in range(1, 6):
        l += step
        print(f"  {n}: {probability(l):.2f}", end="")
    print()
