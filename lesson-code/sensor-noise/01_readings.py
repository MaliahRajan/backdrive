# Fifty readings of a wall that is exactly 50 cm away, from a made-up noisy sensor.
import random

TRUE = 50.0             # cm: we know it only because this is a simulation
random.seed(11)         # the same seed gives the same "random" numbers every run

readings = [round(random.gauss(TRUE, 1.0), 1) for _ in range(50)]

for start in range(0, 50, 10):
    print(" ".join(f"{r:.1f}" for r in readings[start:start + 10]))

print()
print(f"smallest {min(readings):.1f} cm   largest {max(readings):.1f} cm")
