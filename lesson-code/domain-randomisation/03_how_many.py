# Draw the training worlds at random. How many are enough?
import random
from _joint import error, train

TESTS = [(m, d) for m in (0.45, 0.55, 0.65) for d in (5, 15, 25, 35)]

for count in (1, 3, 10, 30):
    results = []
    for seed in range(5):                         # repeat with five different draws
        draw = random.Random(seed)
        worlds = [(draw.uniform(0.4, 0.7), draw.choice(range(0, 41, 5))) for _ in range(count)]
        kp, kd = train(worlds)
        results.append(max(error(kp, kd, m, d) for m, d in TESTS))
    print(f"{count:2d} worlds: worst test error over five tries from "
          f"{min(results):5.1f} to {max(results):5.1f} degrees")
