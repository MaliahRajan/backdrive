"""The mass matrix of the two-link arm at four elbow angles."""
import numpy as np
from _arm2 import mass_matrix

print("elbow     M11      M12      M22")
for deg in (0, 90, 120, 180):
    M = mass_matrix(np.radians(deg))
    print(f"{deg:4d}  {M[0, 0]:7.4f}  {M[0, 1] + 0.0:7.4f}  {M[1, 1]:7.4f}")

M = mass_matrix(np.radians(90))
print("Elbow 90, elbow alone speeds up at 10 rad/s2:")
tau = M @ np.array([0, 10])
print(f"  shoulder torque {tau[0]:.4f} N m, elbow torque {tau[1]:.4f} N m")
