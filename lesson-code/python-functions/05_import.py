import math

import wall_tools

gaps_cm = wall_tools.drive(100, step_cm=15)
print(gaps_cm)
print("stopped at", gaps_cm[-1], "cm")

wheel_radius_cm = 3
turn_cm = 2 * math.pi * wheel_radius_cm
print(f"one wheel turn covers {turn_cm:.1f} cm")
