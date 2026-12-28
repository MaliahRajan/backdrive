"""A reach with a pause in it, and a policy that predicts the next k moves.

The only thing observed is how far the hand still is from the box, d, in cm.
A move of 1 takes the hand 1 cm closer."""
from math import exp
from statistics import median

# The demonstration: five moves, six steps of waiting, five moves.
DEMO_MOVES = [1] * 5 + [0] * 6 + [1] * 5
DEMO_D = [10 - sum(DEMO_MOVES[:t]) for t in range(len(DEMO_MOVES))]


def chunk(d, k):
    """The k moves predicted at distance d: for each step ahead, the median of what the
    demonstrator did from every frame with this distance."""
    key = min(10, max(0, round(d)))
    rows = [t for t, seen in enumerate(DEMO_D) if seen == key]
    if not rows:                                   # d = 0: the demonstration is over
        return [0] * k
    later = lambda t: DEMO_MOVES[t] if t < len(DEMO_MOVES) else 0
    return [median([later(t + i) for t in rows]) for i in range(k)]


def run(k, ensemble=False, box_moves=False, steps=24, m=0.01):
    """Returns the distance after every step and how many times the policy was asked."""
    d, asked, queue, past, trace = 10.0, 0, [], [], [10.0]
    for t in range(steps):
        if box_moves and t == 9:
            d += 3                                 # someone moves the box 3 cm further away
        if ensemble:
            past.append((t, chunk(d, k)))
            asked += 1
            # Every earlier chunk that reaches as far as now, oldest first.
            guesses = [c[t - born] for born, c in past if t - born < k]
            weights = [exp(-m * i) for i in range(len(guesses))]
            move = sum(g * w for g, w in zip(guesses, weights)) / sum(weights)
        else:
            if not queue:
                queue = chunk(d, k)
                asked += 1
            move = queue.pop(0)
        d -= move
        trace.append(d)
    return trace, asked
