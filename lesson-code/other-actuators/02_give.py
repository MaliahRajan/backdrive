"""How far a shut-off cylinder gives way when something pushes on its rod."""
from math import pi

AREA = pi * 0.020**2 / 4      # m²
TRAPPED = 0.050               # m, length of the column of fluid behind the piston
PUSH = 50.0                   # N, an extra push from outside

# Stiffness of a trapped column: (how hard the fluid is to squeeze) x area / length.
AIR = 1.4 * 700_000           # Pa: 1.4 x absolute pressure, for a quick squeeze of air
WATER = 2.2e9                 # Pa: bulk modulus of water

print("fluid    stiffness        gives way by")
for name, modulus in [("air", AIR), ("water", WATER)]:
    stiffness = modulus * AREA / TRAPPED
    print(f"{name:6} {stiffness:12,.0f} N/m   {PUSH / stiffness * 1000:8.3f} mm")
