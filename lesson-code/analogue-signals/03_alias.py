# A 9 Hz wave read 10 times a second gives the same numbers as a 1 Hz wave.
import math

RATE = 10
print("time    9 Hz wave   1 Hz wave")
for i in range(6):
    t = i / RATE
    fast = math.cos(2 * math.pi * 9 * t)
    slow = math.cos(2 * math.pi * 1 * t)
    print(f"{t:.1f} s   {fast:8.3f}    {slow:8.3f}")
