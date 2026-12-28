# A lidar gives a list of distances. Turn each one into a point on the floor.
import math

angle_min = -math.pi / 2        # radians: straight out to the right
angle_increment = math.pi / 6   # 30 degrees between beams
ranges = [1.00, 1.15, 2.00, 1.50, math.inf, 1.20, 0.80]   # metres

print("beam  angle      range      x (ahead)   y (left)")
for i, r in enumerate(ranges):
    angle = angle_min + i * angle_increment
    if not math.isfinite(r):
        print(f"{i:4d}  {math.degrees(angle):4.0f} deg   no echo")
        continue
    x, y = r * math.cos(angle), r * math.sin(angle)
    print(f"{i:4d}  {math.degrees(angle):4.0f} deg   {r:.2f} m   {x:6.2f} m    {y:5.2f} m")
