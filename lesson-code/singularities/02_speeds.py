"""Joint speeds needed to move the hand at 0.1 m/s, close to a straight arm."""
import numpy as np

L1, L2 = 0.20, 0.15


def jacobian(t1, t2):
    a, b = np.radians(t1), np.radians(t1 + t2)
    return np.array([[-L1 * np.sin(a) - L2 * np.sin(b), -L2 * np.sin(b)],
                     [L1 * np.cos(a) + L2 * np.cos(b), L2 * np.cos(b)]])


def directions(t1, t2):
    """Unit vectors at the hand: straight in towards the shoulder, and sideways."""
    a, b = np.radians(t1), np.radians(t1 + t2)
    hand = np.array([L1 * np.cos(a) + L2 * np.cos(b), L1 * np.sin(a) + L2 * np.sin(b)])
    out = hand / np.linalg.norm(hand)
    return -out, np.array([-out[1], out[0]])


print("elbow    pull in (rad/s)      sideways (rad/s)")
print("          shoulder  elbow      shoulder  elbow")
for t2 in (90, 30, 10, 3, 1):
    J = jacobian(30, t2)
    inward, side = directions(30, t2)
    a = np.linalg.solve(J, 0.1 * inward)
    b = np.linalg.solve(J, 0.1 * side)
    print(f"{t2:4d}    {a[0]:8.2f} {a[1]:7.2f}      {b[0]:8.2f} {b[1]:7.2f}")

print("\nElbow angle as the hand is pulled in from full stretch, 2 mm at a time")
for mm in (350, 348, 346, 344, 342):
    r = mm / 1000
    c = (r * r - L1**2 - L2**2) / (2 * L1 * L2)
    print(f"  {mm} mm from the shoulder: {np.degrees(np.arccos(min(c, 1.0))):5.1f} deg")
