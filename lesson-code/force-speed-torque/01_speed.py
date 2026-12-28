# How fast does a wheel carry the robot?
import math

RADIUS = 0.03                                  # wheel radius in metres
around = 2 * math.pi * RADIUS                  # distance rolled in one turn

print(f"one turn rolls {around * 100:.1f} cm")
for turns_each_second in [0.5, 1, 2, 5]:
    speed = around * turns_each_second
    print(f"{turns_each_second:>3} turns a second  ->  {speed:.2f} m/s")
