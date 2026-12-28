"""Plan round the post in joint space: a rapidly exploring random tree, then shortcuts."""
from math import dist

from _scene import GOAL_A, START, between, first_hit


class Random:
    """The same numbers on every computer."""

    def __init__(self, seed):
        self.state = seed * 1000003 % 2147483647
        for _ in range(5):
            self.next()

    def next(self):
        self.state = self.state * 48271 % 2147483647
        return self.state / 2147483647


def rrt(seed, start=START, goal=GOAL_A, step=20, tries=2000):
    random = Random(seed)
    nodes, parent = [start], [None]
    for _ in range(tries):
        sample = goal if random.next() < 0.1 else (random.next() * 180, random.next() * 300 - 150)
        i = min(range(len(nodes)), key=lambda k: dist(nodes[k], sample))
        gap = dist(nodes[i], sample)
        if gap == 0:
            continue
        new = between(nodes[i], sample, min(1.0, step / gap))
        if first_hit(nodes[i], new, 1):
            continue
        nodes.append(new)
        parent.append(i)
        if dist(new, goal) <= step and not first_hit(new, goal, 1):
            route, k = [goal], len(nodes) - 1
            while k is not None:
                route.append(nodes[k])
                k = parent[k]
            return route[::-1], len(nodes)
    return None, len(nodes)


def shortcut(route):
    """From each pose, jump to the furthest later pose that can be reached directly."""
    short, i = [route[0]], 0
    while i < len(route) - 1:
        j = len(route) - 1
        while j > i + 1 and first_hit(route[i], route[j], 1):
            j -= 1
        short.append(route[j])
        i = j
    return short


def length(route):
    return sum(dist(a, b) for a, b in zip(route, route[1:]))


if __name__ == "__main__":
    print("seed  tree  poses  length   after shortcuts")
    for seed in range(1, 6):
        route, size = rrt(seed)
        short = shortcut(route)
        print(f"{seed:4}  {size:4}  {len(route):5}  {length(route):4.0f} deg  "
              f"{len(short)} poses, {length(short):.0f} deg")
