"""The same percentage means very different things with few and many trials."""
from _eval import wilson

print("successes / trials   share   95% interval")
for k, n in [(7, 10), (14, 20), (70, 100), (700, 1000), (5, 5), (20, 20), (0, 10)]:
    low, high = wilson(k, n)
    print(f"{k:9d} / {n:<6d}  {100 * k / n:4.0f}%   {100 * low:3.0f}% to {100 * high:3.0f}%")
