"""Success counts, what they do and do not tell you."""
from math import comb, sqrt


def wilson(k, n, z=1.96):
    """A 95% Wilson interval for the true success rate, after k successes in n trials."""
    centre = (k + z * z / 2) / (n + z * z)
    half = z / (n + z * z) * sqrt(k * (n - k) / n + z * z / 4)
    return max(0.0, centre - half), min(1.0, centre + half)


def chance(k, n, p):
    """The chance of exactly k successes in n trials, when each succeeds with chance p."""
    return comb(n, k) * p**k * (1 - p) ** (n - k)


def who_wins(n, p_a, p_b):
    """The chances that B scores more than A, the same, and less, with n trials each."""
    more = same = less = 0.0
    for a in range(n + 1):
        for b in range(n + 1):
            c = chance(a, n, p_a) * chance(b, n, p_b)
            if b > a:
                more += c
            elif b == a:
                same += c
            else:
                less += c
    return more, same, less
