"""B really is better (80% against 70%). How often does a test say so?"""
from _eval import who_wins

print("trials each   B ahead   tie    A ahead")
for n in [5, 10, 20, 50, 200]:
    more, same, less = who_wins(n, 0.7, 0.8)
    print(f"{n:8d}      {100 * more:5.1f}%  {100 * same:5.1f}%  {100 * less:5.1f}%")
