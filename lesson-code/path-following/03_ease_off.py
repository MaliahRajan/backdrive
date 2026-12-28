"""Does slowing for tight arcs rescue a bad setting?"""
from pursuit import follow

print("speed 0.3 m/s  lookahead  lag    steady speed  eases off")
for look, lag in ((0.05, 0.6), (0.15, 0.6), (0.45, 0.6), (0.60, 0.2)):
    results = []
    for slow in (False, True):
        run = follow(look, speed=0.3, lag=lag, slow=slow)
        word = "arrived" if run["arrived"] else "hit"
        results.append(f"{word} {run['time']:4.1f} s")
    print(f"               {look:6.2f} m  {lag:.1f} s  {results[0]:13} {results[1]}")
