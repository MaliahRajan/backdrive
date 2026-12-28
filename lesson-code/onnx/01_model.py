# What has to travel from the training computer to the robot.
import numpy as np
from _policy import act, fit, observe

model = fit()
total = 0
for name, array in model.items():
    total += array.size
    print(f"{name:5s} shape {str(array.shape):8s} {np.array2string(array.ravel()[:3], separator=', ')} ...")
print(f"{total} numbers, {total * 4} bytes as 32-bit numbers")
start = observe(0.0, 0.0)
print(f"at the start: observation {start.round(3)}, torque {act(model, start):.3f} N·m")
