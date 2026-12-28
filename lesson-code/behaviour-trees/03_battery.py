from _bt import build, run

print("tree                    distance  battery flat")
for name, options in (("battery first, reactive", {}),
                      ("battery first, memory", {"reactive": False}),
                      ("delivery first", {"battery_first": False})):
    world, _, _ = run(build(**options), "TTB" + "T" * 10)
    print(f"{name:24s}{world.distance:8d}  {world.flat}")
