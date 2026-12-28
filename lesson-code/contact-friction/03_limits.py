"""What friction allows a robot to do on three floors."""
from math import atan, degrees

G = 9.81
SPEED = 0.5   # m/s
# Approximate static values from a textbook table, for shoes and wood.
floors = [("shoes on ice", 0.1), ("wood on wood", 0.5), ("shoes on wood", 0.9)]

for name, mu in floors:
    slope = degrees(atan(mu))          # steepest slope it can rest on
    brake = mu * G                     # hardest braking without slipping
    distance = SPEED**2 / (2 * brake)  # best case, gripping all the way
    print(f"{name:14} slope {slope:4.1f} deg  braking {brake:4.2f} m/s^2"
          f"  stops in {100 * distance:4.1f} cm")
