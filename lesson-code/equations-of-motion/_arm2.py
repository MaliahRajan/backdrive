"""The two-link arm: links of 0.20 m and 0.15 m, uniform rods of 0.3 kg and 0.2 kg.
Angles in radians. q1 is the shoulder from level, q2 the elbow from the first link."""
import numpy as np

L1, L2 = 0.20, 0.15
M1, M2 = 0.3, 0.2
C1, C2 = L1 / 2, L2 / 2                          # joint to the middle of each link
I1, I2 = M1 * L1**2 / 12, M2 * L2**2 / 12       # about each link's own middle
G = 9.81


def mass_matrix(q2):
    c = np.cos(q2)
    m11 = I1 + M1 * C1**2 + I2 + M2 * (L1**2 + C2**2 + 2 * L1 * C2 * c)
    m12 = I2 + M2 * (C2**2 + L1 * C2 * c)
    m22 = I2 + M2 * C2**2
    return np.array([[m11, m12], [m12, m22]])


def velocity_torque(q2, w1, w2):
    """The centripetal and Coriolis torques."""
    h = M2 * L1 * C2 * np.sin(q2)
    return np.array([-h * (2 * w1 * w2 + w2**2), h * w1**2])


def gravity_torque(q1, q2):
    elbow = M2 * G * C2 * np.cos(q1 + q2)
    return np.array([(M1 * C1 + M2 * L1) * G * np.cos(q1) + elbow, elbow])


def torques(q, w, a):
    """Inverse dynamics: the motor torques for this pose, speed and acceleration."""
    return mass_matrix(q[1]) @ a + velocity_torque(q[1], *w) + gravity_torque(*q)


def accelerations(q, w, tau):
    """Forward dynamics: what these torques do."""
    rest = tau - velocity_torque(q[1], *w) - gravity_torque(*q)
    return np.linalg.solve(mass_matrix(q[1]), rest)
