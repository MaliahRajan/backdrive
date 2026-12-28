from _bt import build, run

world, lines, result = run(build(), "TTXTTTTTT")
for n, (log, status) in enumerate(lines, 1):
    print(f"tick {n}: {log}  -> {status}")
print("distance", world.distance)
