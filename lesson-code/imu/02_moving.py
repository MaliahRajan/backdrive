# A level robot speeds up. What does "tilt from gravity" report?
import math

G = 9.81   # m/s²

print("forward acceleration   reported tilt   (true tilt is 0)")
for a in [0.0, 0.5, 1.0, 2.0, 4.0]:
    print(f"{a:14.1f} m/s²   {math.degrees(math.atan2(a, G)):10.1f} deg")
