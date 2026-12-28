"""How far a point moves in the picture, for three kinds of camera motion."""
import numpy as np

F, CX, CY = 400.0, 320.0, 240.0


def pixels(points):
    return F * points[:, :2] / points[:, 2:] + (CX, CY)


def move(points, turn_deg=0.0, shift=(0, 0, 0)):
    """The points as seen after the camera shifts, then turns to its right."""
    a = np.radians(turn_deg)
    R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    return (points - shift) @ R          # the camera moves, so the points move the other way


near = np.array([[0.5, 0.2, 2.0]])      # x right, y down, z forward, metres
far = near * 4                          # on the same line of sight, four times as deep

for name, turn, shift in [("20 cm to the right", 0, (0.2, 0, 0)),
                          ("20 cm forward", 0, (0, 0, 0.2)),
                          ("turn 3 degrees", 3, (0, 0, 0))]:
    for label, p in [("near", near), ("far ", far)]:
        d = pixels(move(p, turn, shift)) - pixels(p)
        print(f"{name:20s} {label}: {d[0, 0]:7.1f} across, {d[0, 1]:5.1f} down")

small = pixels(move(near, 2, (0.2, 0, 0.1)))
big = pixels(move(near * 3, 2, (0.6, 0, 0.3)))     # the world and the step, three times over
print("world and step tripled, largest change in any pixel:", f"{np.abs(big - small).max():.6f}")
