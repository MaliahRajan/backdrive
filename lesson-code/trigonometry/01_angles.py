import math

for degrees in [30, 90, 180, 360]:
    radians = math.radians(degrees)          # degrees * pi / 180
    print(f"{degrees:3d} degrees = {radians:.3f} rad")

print(f"1 rad = {math.degrees(1):.1f} degrees")

link_m = 0.20                                 # upper link of the arm
turn_rad = math.radians(90)
print(f"elbow travels {link_m * turn_rad:.3f} m")
