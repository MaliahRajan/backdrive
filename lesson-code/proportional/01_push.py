import math

KP = 2.0                      # N·m of torque for each radian of error
TARGET = math.radians(30)

for angle_deg in [0, 15, 29, 30, 45]:
    error = TARGET - math.radians(angle_deg)
    torque = KP * error
    print(f"at {angle_deg:2d} deg  error {math.degrees(error):+4.0f} deg  torque {torque:+.3f} N·m")
