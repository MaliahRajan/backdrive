import random


def run(q, slip, gate, seed):
    """40 half-second steps. Returns the typical (root mean square) error and the rejected count."""
    random.seed(seed)
    truth, x, p, r = 250.0, 250.0, 1.0, 16.0
    total, rejected = 0.0, 0
    for i in range(1, 41):
        moved = 0.0 if slip and 20 < i <= 30 else 5.0   # wheels spin on the spot
        truth += -moved + random.gauss(0, 0.5)
        z = truth + random.gauss(0, 4.0)
        x, p = x - 5.0, p + q                           # predict
        surprise = z - x
        if gate and abs(surprise) > 3 * (p + r) ** 0.5:
            rejected += 1                               # reading thrown away
        else:
            k = p / (p + r)
            x, p = x + k * surprise, (1 - k) * p        # update
        total += (x - truth) ** 2
    return (total / 40) ** 0.5, rejected


def average(q, slip, gate):
    """The same run with 200 different sets of noise, averaged."""
    results = [run(q, slip, gate, seed) for seed in range(200)]
    return sum(e for e, n in results) / 200, sum(n for e, n in results) / 200


print("     Q     no slip   slip   slip + gate   readings rejected")
for q in [0.01, 0.25, 4.0, 25.0]:
    calm, _ = average(q, False, False)
    slipping, _ = average(q, True, False)
    gated, count = average(q, True, True)
    print(f"{q:6.2f}   {calm:7.2f}  {slipping:6.2f}   {gated:11.2f}   {count:17.1f}")
