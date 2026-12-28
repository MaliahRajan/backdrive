# The same network, fed correctly and wrongly.
from _policy import act, drive, fit, observe, shown

model = fit()
seen = observe(0.9, 1.0)
swapped = seen[[1, 0, 2]]
print(f"correct inputs:     torque {act(model, seen):6.3f} N·m, {shown(drive(model))}")
print(f"two inputs swapped: torque {act(model, swapped):6.3f} N·m, "
      f"{shown(drive(model, order=(1, 0, 2)))}")
print(f"scaling forgotten:  torque {act(model, seen, scale=False):6.3f} N·m, "
      f"{shown(drive(model, scale=False))}")
