"""A beam held at one end with a weight on the other: formula against brute force."""
FORCE = 0.5 * 9.81            # N, the course joint's 0.5 kg
LENGTH = 0.200                # m
WIDTH, DEPTH = 0.020, 0.005   # m
MATERIALS = {"aluminium": (70e9, 220e6), "PLA, along": (3.4e9, 40e6), "PLA, across": (2.3e9, 7.2e6)}

second_moment = WIDTH * DEPTH**3 / 12                 # m⁴


def sag_by_slices(young, slices=1000):
    """Walk out from the wall, adding up how much each thin slice bends."""
    dx = LENGTH / slices
    slope = sag = 0.0
    for i in range(slices):
        x = (i + 0.5) * dx
        curve = FORCE * (LENGTH - x) / (young * second_moment)
        sag += slope * dx + curve * dx * dx / 2
        slope += curve * dx
    return sag


stress = FORCE * LENGTH * (DEPTH / 2) / second_moment
print(f"largest stress, at the wall: {stress / 1e6:.1f} MPa")
print("material      formula    slices   safety factor")
for name, (young, strength) in MATERIALS.items():
    formula = FORCE * LENGTH**3 / (3 * young * second_moment)
    print(f"{name:11} {formula * 1000:7.2f} mm {sag_by_slices(young) * 1000:6.2f} mm   {strength / stress:6.1f}")
