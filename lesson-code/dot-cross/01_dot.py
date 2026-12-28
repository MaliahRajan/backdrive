"""The dot product and the angle between two arrows. Lengths in metres."""
import numpy as np

link1 = np.array([0.173, 0.100])      # shoulder to elbow
link2 = np.array([0.000, 0.150])      # elbow to hand


def angle_between(a, b):
    """The angle between two arrows, in degrees, from 0 to 180."""
    cos_angle = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
    return np.degrees(np.arccos(np.clip(cos_angle, -1.0, 1.0)))


print(f"link1 . link2    {np.dot(link1, link2):.4f} m^2")
print(f"angle between    {angle_between(link1, link2):.1f} degrees")
print(f"same direction   {angle_between(link1, 2 * link1):.1f} degrees")
print(f"at right angles  {np.dot(link1, np.array([-0.100, 0.173])):.4f} m^2")
