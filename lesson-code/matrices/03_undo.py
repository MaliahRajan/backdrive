"""Two motors move one pen. Find the motor travel that gives a wanted pen move."""
import numpy as np

mix = np.array([[0.5, 0.5],           # pen x = half of (motor 1 + motor 2)
                [0.5, -0.5]])         # pen y = half of (motor 1 - motor 2)
wanted = np.array([30.0, 10.0])       # pen move in millimetres

motors = np.linalg.solve(mix, wanted)
print("motor travel     ", motors)
print("check, pen moves ", mix @ motors)
print("inverse of mix:")
print(np.linalg.inv(mix))
print("mix @ inverse:")
print(mix @ np.linalg.inv(mix))

broken = np.array([[0.5, 0.5],        # motor 2 fitted to move the pen just as motor 1 does
                   [0.5, 0.5]])
try:
    np.linalg.solve(broken, wanted)
except np.linalg.LinAlgError as error:
    print("no answer:", error)
