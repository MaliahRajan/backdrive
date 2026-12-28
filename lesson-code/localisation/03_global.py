from _mcl import run

print("particles  found after 12 steps, in 20 runs")
for n in (100, 500, 3000):
    found = sum(run("S" * 12, n=n, seed=s)["error"] < 30 for s in range(1, 21))
    print(f"{n:9d}  {found:5d}")
