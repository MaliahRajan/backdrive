from path import descend, gap_along_line, guess, length, cost_and_slope

print("first guess  rounds  length    room    cost")
for kind in ("straight", "above", "below"):
    for rounds in (0, 50, 2000):
        path, _ = descend(guess(kind, 16), rounds=rounds)
        cost, _ = cost_and_slope(path, 1.0, 2.0)
        print(f"{kind:11}  {rounds:6}  {length(path):4.0f}  {gap_along_line(path):6.1f}  {cost:6.0f}")
