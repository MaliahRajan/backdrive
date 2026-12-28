# Learning which of three grasps to use, by nudging the chances directly.
import math

WORKS = [0.3, 0.5, 0.8]          # how often each grasp succeeds (hidden from the learner)

def softmax(h):
    top = max(h)
    e = [math.exp(x - top) for x in h]
    return [x / sum(e) for x in e]

def learn(step, baseline, extra, tries, seed):
    """Returns the three chances after `tries` grasps."""
    state = seed * 7919
    def chance():
        nonlocal state
        state = state * 48271 % 2147483647
        return state / 2147483647
    for _ in range(10):
        chance()
    h, average = [0.0, 0.0, 0.0], 0.0
    for t in range(1, tries + 1):
        p = softmax(h)
        u, a = chance(), 0
        while a < 2 and u >= p[a]:
            u -= p[a]
            a += 1
        reward = (1 if chance() < WORKS[a] else 0) + extra
        average += (reward - average) / t
        surprise = reward - (average if baseline else 0)
        for i in range(3):
            h[i] += step * surprise * ((1 if i == a else 0) - p[i])
    return softmax(h)

print("step  baseline  extra  tries   sure of best  sure of a worse one   (out of 10 learners)")
for step, baseline, extra, tries in [(0.05, True, 0, 100), (0.2, True, 0, 500), (0.2, False, 0, 500),
                                     (0.2, False, 4, 500), (0.2, True, 4, 500), (4, False, 0, 100)]:
    ends = [learn(step, baseline, extra, tries, seed) for seed in range(1, 11)]
    good = sum(p[2] > 0.9 for p in ends)
    bad = sum(max(p[0], p[1]) > 0.9 for p in ends)
    print(f"{step:4}  {'yes' if baseline else 'no ':8}  {extra:5}  {tries:5}   {good:12}  {bad:19}")
