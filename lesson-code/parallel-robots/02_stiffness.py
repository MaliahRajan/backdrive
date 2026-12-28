"""How far does a 5 N push move the hand, if each motor holds its angle like a spring?"""
import numpy as np

K = 20.0          # motor stiffness, N*m per radian (made up)
PUSH = 5.0        # N
D, A, B = 0.10, 0.17, 0.18
L1, L2 = 0.20, 0.15


def five_bar_jacobian(hand):
    u, turn = [], []
    for mx, outwards in ((-D / 2, 1), (D / 2, -1)):
        to = hand - np.array([mx, 0.0])
        r = np.linalg.norm(to)
        q = np.arctan2(to[1], to[0]) + outwards * np.arccos((A**2 + r**2 - B**2) / (2 * A * r))
        elbow = np.array([mx + A * np.cos(q), A * np.sin(q)])
        along = (hand - elbow) / B
        u.append(along)
        turn.append(along @ (A * np.array([-np.sin(q), np.cos(q)])))
    return np.linalg.solve(np.array(u), np.diag(turn))


def arm_jacobian(hand):
    t2 = np.arccos((hand @ hand - L1**2 - L2**2) / (2 * L1 * L2))
    t1 = np.arctan2(hand[1], hand[0]) - np.arctan2(L2 * np.sin(t2), L1 + L2 * np.cos(t2))
    a, b = t1, t1 + t2
    return np.array([[-L1 * np.sin(a) - L2 * np.sin(b), -L2 * np.sin(b)],
                     [L1 * np.cos(a) + L2 * np.cos(b), L2 * np.cos(b)]])


def worst_mm(J):
    """Largest movement over all push directions, in mm."""
    return 1000 * PUSH / K * np.linalg.eigvalsh(J @ J.T)[-1]


print("hand (m)        five-bar   two-link arm")
for hand in ((0.0, 0.25), (0.08, 0.22), (-0.08, 0.22), (0.0, 0.31), (0.0, 0.15)):
    p = np.array(hand)
    print(f"({p[0]:5.2f}, {p[1]:.2f})   {worst_mm(five_bar_jacobian(p)):6.1f} mm   {worst_mm(arm_jacobian(p)):6.1f} mm")

# Area each can reach: test points on a 2 mm grid.
step = 0.002
x, y = np.meshgrid(np.arange(-0.4, 0.4, step) + step / 2, np.arange(-0.4, 0.4, step) + step / 2)
leg = [np.hypot(x - mx, y) for mx in (-D / 2, D / 2)]
both = np.logical_and.reduce([(r <= A + B) & (r >= abs(A - B)) for r in leg])
serial = (np.hypot(x, y) <= L1 + L2) & (np.hypot(x, y) >= L1 - L2)
print(f"\nreach: five-bar {both.sum() * step**2:.3f} m2, two-link arm {serial.sum() * step**2:.3f} m2")
