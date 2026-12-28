"""Joint torques that make the hand of a two-link arm feel like a spring."""
from math import cos, radians, sin

L1, L2 = 0.20, 0.15      # link lengths, m


def jacobian(q1, q2):
    """Rows: hand x and y. Columns: shoulder and elbow."""
    s1, c1 = sin(q1), cos(q1)
    s12, c12 = sin(q1 + q2), cos(q1 + q2)
    return [[-L1 * s1 - L2 * s12, -L2 * s12],
            [L1 * c1 + L2 * c12, L2 * c12]]


def gravity(q1, q2):
    """Holding torques of the course arm (N m), from the gravity lesson."""
    elbow = 0.147 * cos(q1 + q2)
    return [0.687 * cos(q1) + elbow, elbow]


def torques(q1, q2, stiffness, error):
    """stiffness: (kx, ky) in N/m. error: target minus hand, (ex, ey) in m.
    The arm is at rest, so there is no damping force here."""
    fx, fy = stiffness[0] * error[0], stiffness[1] * error[1]
    J, g = jacobian(q1, q2), gravity(q1, q2)
    return [J[0][i] * fx + J[1][i] * fy + g[i] for i in range(2)]


q = radians(30), radians(60)
print("pose: shoulder 30 deg, elbow 60 deg")
print("gravity alone:     shoulder {:.3f}  elbow {:.3f} N m".format(*gravity(*q)))
for name, k in [("soft in x", (50, 800)), ("soft in y", (800, 50))]:
    t = torques(*q, k, (0.01, 0.01))
    print(f"{name}, 1 cm off both ways: shoulder {t[0]:.3f}  elbow {t[1]:.3f} N m")
print()
print("model error 0.1 N m at the shoulder, so the hand sags:")
lever = jacobian(*q)[1][0]     # shoulder lever arm for a vertical force
for k in [50, 200, 800]:
    print(f"  stiffness {k:3} N/m: about {1000 * 0.1 / lever / k:.1f} mm")
