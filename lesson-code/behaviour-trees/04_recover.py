from _bt import build, run

for name, recover in (("without recovery", False), ("with recovery", True)):
    world, lines, result = run(build(recover=recover), "TTXTTTTTT")
    print(f"{name}: distance {world.distance}, last status {result}")
