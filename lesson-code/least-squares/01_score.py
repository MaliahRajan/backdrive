"""Score two guesses at the line reading = a * u + c."""
from _data import cost, reading, u

for a, c in [(1.0, 3.0), (1.0, 3.2)]:
    miss = a * u + c - reading
    print(f"a = {a}, c = {c}")
    print("  misses:", " ".join(f"{m:+.2f}" for m in miss))
    print(f"  plain sum {sum(miss):+.2f}, sum of squares {cost(a, c):.4f}")
