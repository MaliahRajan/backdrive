# A policy that rolls dice: three scores become three chances.
import math

def softmax(scores):
    top = max(scores)
    e = [math.exp(s - top) for s in scores]
    return [x / sum(e) for x in e]

seed = 4
def chance():                                  # a number from 0 to 1, the same every run
    global seed
    seed = seed * 48271 % 2147483647
    return seed / 2147483647

def pick(p):                                   # choose 0, 1 or 2 with these chances
    u, a = chance(), 0
    while a < len(p) - 1 and u >= p[a]:
        u -= p[a]
        a += 1
    return a

for _ in range(10):                            # discard the first few
    chance()
for h in [[0.0, 0.0, 0.0], [0.0, 1.0, 2.0], [0.0, 0.0, 5.0]]:
    p = softmax(h)
    counts = [0, 0, 0]
    for _ in range(1000):
        counts[pick(p)] += 1
    print(f"scores {h}: chances {p[0]:.3f} {p[1]:.3f} {p[2]:.3f}, "
          f"picked {counts[0]:3d} {counts[1]:3d} {counts[2]:3d} times in 1000")
