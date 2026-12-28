# Where is the elbow? The upper link is 0.20 m long.
import math

L1 = 0.20
print(" angle       x        y")
for degrees in [0, 40, 90, 140, 220, 320]:
    theta = math.radians(degrees)
    x = L1 * math.cos(theta)
    y = L1 * math.sin(theta)
    print(f"{degrees:5d}   {x:6.3f}   {y:6.3f}")
