"""One bracket, printed two ways. Strengths are PLA tensile values from one study."""
FORCE = 3 * 9.81          # N, a 3 kg load on the end
LENGTH = 0.120            # m
WIDTH, DEPTH = 0.020, 0.010

stress = FORCE * LENGTH * (DEPTH / 2) / (WIDTH * DEPTH**3 / 12) / 1e6     # MPa
print(f"largest stress: {stress:.1f} MPa (solid section)")

# Flat: the printed lines run along the bracket. Upright: the pull is across them.
for name, strength in [("lying flat", 39.95), ("standing upright", 7.24)]:
    safety = strength / stress
    print(f"{name:17} strength {strength:5.2f} MPa   safety factor {safety:.2f}")
