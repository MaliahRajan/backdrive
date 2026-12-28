# Readings every 0.1 s, but the decision takes a while to reach the motors.
from importlib import import_module

stop_gap = import_module("01_period").stop_gap

print("delay     at 20 cm/s   at 60 cm/s")
for delay in [0.0, 0.1, 0.3, 0.5]:
    slow, fast = stop_gap(20, 0.1, delay), stop_gap(60, 0.1, delay)
    print(f"{delay:3.1f} s    {slow:7.1f} cm   {fast:7.1f} cm")
