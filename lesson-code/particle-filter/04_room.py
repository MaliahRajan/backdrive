import math
import random

POSTS = [(0.0, 0.0), (4.0, 0.0), (2.0, 3.0)]     # known positions in a 4 m by 3 m room
RANGE_SD = 0.10


def gaussian(error, sd):
    """Height of a bell curve: how likely an error of this size is."""
    return math.exp(-0.5 * (error / sd) ** 2)


def move(p, ds, turn):
    x, y, heading = p
    middle = heading + turn / 2
    return (x + ds * math.cos(middle), y + ds * math.sin(middle), heading + turn)


def run(posts, n=2000, steps=20, seed=2):
    rng = random.Random(seed)
    truth = (1.0, 1.0, 0.0)
    cloud = [(rng.uniform(0, 4), rng.uniform(0, 3), rng.uniform(-math.pi, math.pi)) for _ in range(n)]
    history = []
    for _ in range(steps):
        ds, turn = 0.1, 0.1
        truth = move(truth, ds + rng.gauss(0, 0.01), turn + rng.gauss(0, 0.02))
        cloud = [move(p, ds + rng.gauss(0, 0.02), turn + rng.gauss(0, 0.03)) for p in cloud]
        weights = [1.0] * n
        for px, py in posts:
            reading = math.hypot(px - truth[0], py - truth[1]) + rng.gauss(0, RANGE_SD)
            for k, p in enumerate(cloud):
                weights[k] *= gaussian(reading - math.hypot(px - p[0], py - p[1]), RANGE_SD)
        cloud = rng.choices(cloud, weights=weights, k=n)
        history.append((truth, cloud))
    return history


def spread(truth, cloud):
    """Typical distance of the particles from the robot, m."""
    return math.sqrt(sum((p[0] - truth[0]) ** 2 + (p[1] - truth[1]) ** 2 for p in cloud) / len(cloud))


if __name__ == "__main__":
    print("typical distance of the particles from the robot, m")
    print("step  one post  two posts  three posts")
    results = [run(POSTS[:k]) for k in (1, 2, 3)]
    for i in (1, 5, 10, 20):
        row = [spread(*r[i - 1]) for r in results]
        print(f"{i:4d}  {row[0]:8.2f}  {row[1]:9.2f}  {row[2]:11.2f}")
