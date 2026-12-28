"""Gravity torques for the two-link arm, and how a compensated arm answers a push."""
import numpy as np

L1, L2, M1, M2, G = 0.20, 0.15, 0.3, 0.2, 9.81


def gravity_torque(q1, q2):
    elbow = M2 * G * L2 / 2 * np.cos(q1 + q2)
    return np.array([(M1 * L1 / 2 + M2 * L1) * G * np.cos(q1) + elbow, elbow])


print("shoulder  elbow   torque needed to hold still (N m)")
for d1, d2 in [(0, 0), (0, 90), (45, 45), (90, 0), (-30, 120)]:
    t = gravity_torque(np.radians(d1), np.radians(d2))
    print(f"{d1:6d} {d2:6d}   {t[0] + 0.0:7.3f} {t[1] + 0.0:7.3f}")

# Gravity cancelled: what is left is the mass matrix. Push the hand up with 1 N.
q = np.radians([30, 60])
u1 = np.array([np.cos(q[0]), np.sin(q[0])])
u2 = np.array([np.cos(q.sum()), np.sin(q.sum())])
Jac = np.array([[-L1 * u1[1] - L2 * u2[1], -L2 * u2[1]], [L1 * u1[0] + L2 * u2[0], L2 * u2[0]]])
tau = Jac.T @ np.array([0, 1.0])
c = np.cos(q[1])
M = np.array([[0.0135 + 0.006 * c, 0.0015 + 0.003 * c], [0.0015 + 0.003 * c, 0.0015]])
acc = np.linalg.solve(M, tau)
print(f"push of 1 N gives torques {tau[0]:.3f}, {tau[1]:.3f} N m")
print(f"and accelerations {acc[0] + 0.0:.1f}, {acc[1] + 0.0:.1f} rad/s2 from rest")
