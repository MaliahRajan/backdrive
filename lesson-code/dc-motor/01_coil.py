TURNS = 100        # loops of wire in the coil
FIELD = 0.25       # tesla, from the magnets
SIDE = 0.025       # m, length of each side that sits in the field
RADIUS = 0.008     # m, from the shaft to each side

kt = 2 * TURNS * FIELD * SIDE * RADIUS      # two sides, TURNS wires each
print(f"Kt = {kt:.4f} N·m per amp")
for amps in [0.25, 0.5, 1.0, 2.0]:
    print(f"{amps:4.2f} A gives {kt * amps * 1000:4.1f} mN·m")
print(f"current to hold 0.981 N·m with no gears: {0.981 / kt:.0f} A")
