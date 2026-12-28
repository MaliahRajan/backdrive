# The forces on two bearings when the load hangs out beyond them.
WEIGHT = 0.2 * 9.81  # N, a 0.2 kg load
OVERHANG = 60        # mm from the near bearing to the load


def cantilever(spacing):
    far = WEIGHT * OVERHANG / spacing
    near = WEIGHT + far
    return near, far


print(f"load {WEIGHT:.2f} N, {OVERHANG} mm out")
for spacing in [8, 20, 40]:
    near, far = cantilever(spacing)
    print(f"bearings {spacing:2} mm apart: near {near:5.1f} N, far {far:5.1f} N")
print(f"held on both sides, load in the middle: {WEIGHT / 2:.1f} N each")
