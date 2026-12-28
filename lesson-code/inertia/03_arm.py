"""Inertia of a two-link arm about its shoulder, with the elbow locked at different angles."""
from math import cos, radians

M1, L1 = 0.3, 0.20   # upper link: mass in kg, length in m (an invented example arm)
M2, L2 = 0.2, 0.15   # lower link


def shoulder_inertia(elbow):
    """elbow: how far the lower link is bent from straight, in degrees."""
    upper = M1 * L1**2 / 3                # a rod about its end
    half = L2 / 2
    # Shoulder to the middle of the lower link, by the law of cosines.
    d2 = L1**2 + half**2 + 2 * L1 * half * cos(radians(elbow))
    lower = M2 * L2**2 / 12 + M2 * d2     # parallel axis theorem
    return upper, lower


for elbow in [0, 60, 90, 120, 180]:
    upper, lower = shoulder_inertia(elbow)
    print(f"elbow {elbow:3d} deg: upper {upper:.5f} + lower {lower:.5f}"
          f" = {upper + lower:.5f} kg m^2")
