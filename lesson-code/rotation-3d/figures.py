from math import cos, radians, sin

import numpy as np

from _view3 import View3


def rot(axis, degrees):
    c, s = cos(radians(degrees)), sin(radians(degrees))
    return np.array({"x": [[1, 0, 0], [0, c, -s], [0, s, c]],
                     "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]],
                     "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis])


I = np.eye(3)

# Walk 1: a quarter turn about each axis.
steps = [(I, "before turning", "x, y, z line up with the table"),
         (rot("z", 90), "90 deg about z", "z stays; x goes to y"),
         (rot("x", 90), "90 deg about x", "x stays; y goes to z"),
         (rot("y", 90), "90 deg about y", "y stays; z goes to x")]
for i, (R, title, note) in enumerate(steps, 1):
    f = View3(210, 165, 100)
    f.body(R)
    f.notes(410, [(title, ""), (note, "dim")])
    f.save(f"rotation-3d/axes-{i}")

# Walk 2: two orders, side by side.
Rx, Rz = rot("x", 90), rot("z", 90)
frames = [(I, I, "both parts start flat"),
          (Rx, Rz, "left: x turn. right: z turn"),
          (Rz @ Rx, Rx @ Rz, "then the other turn"),
          (Rz @ Rx, Rx @ Rz, "not the same pose")]
for i, (left, right, note) in enumerate(frames, 1):
    f = View3(170, 160, 75)
    f.body(left).body(right, (300, 0))
    f.text(170, 290, "x first, then z", "dim").text(470, 290, "z first, then x", "dim")
    f.text(320, 24, note)
    if i == 4:
        f.text(170, 310, "x arrow ends along table y", "t-accent").text(470, 310, "x arrow ends along table z", "t-accent")
    f.save(f"rotation-3d/order-{i}")

# Walk 3: roll, then pitch, then yaw about the table's axes.
roll, pitch, yaw = 30, 30, 60
states = [(I, "start"), (rot("x", roll), "roll 30 deg about x"), (rot("y", pitch) @ rot("x", roll), "then pitch 30 deg about y"),
          (rot("z", yaw) @ rot("y", pitch) @ rot("x", roll), "then yaw 60 deg about z")]
for i, (R, note) in enumerate(states, 1):
    f = View3(210, 180, 100)
    f.axes(0.6, (-150, 100))
    f.body(R)
    f.notes(420, [(note, ""), ("small corner: table axes", "dim")])
    f.save(f"rotation-3d/rpy-{i}")

# Static: which way is positive.
f = View3(320, 180, 110)
f.axes(1.4)
for centre, a, b in [((1.0, 0, 0), (0, 1, 0), (0, 0, 1)), ((0, 1.0, 0), (0, 0, 1), (1, 0, 0)), ((0, 0, 1.0), (1, 0, 0), (0, 1, 0))]:
    pts = [tuple(centre[k] + 0.25 * (cos(radians(t)) * a[k] + sin(radians(t)) * b[k]) for k in range(3)) for t in range(0, 281, 10)]
    f.curve(pts[:-1], "accent")
    f.vec3(pts[-2], pts[-1], "accent")
f.text(320, 308, "positive turn: thumb along the axis, fingers curl this way", "dim")
f.save("rotation-3d/positive")

# Static: the columns of one matrix are the part's arrows.
R = rot("z", 90) @ rot("x", 90)
f = View3(170, 180, 100)
f.body(R)
cols = [("x arrow", 0, "t-accent"), ("y arrow", 1, "t-second"), ("z arrow", 2, "")]
for j, (name, col, cls) in enumerate(cols):
    x = 390 + j * 80
    f.text(x, 80, name, cls)
    for i in range(3):
        f.text(x, 120 + i * 28, f"{int(round(R[i, col]))}", cls)
f.text(470, 220, "each column is one of the part's arrows,", "dim").text(470, 240, "written in table coordinates", "dim")
f.save("rotation-3d/columns")
