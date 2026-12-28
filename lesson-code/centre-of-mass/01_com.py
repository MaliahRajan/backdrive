"""Centre of mass of a biped made of point masses, seen from the front. Units: kg, cm."""
import numpy as np

names = ["torso", "left leg", "right leg", "left foot", "right foot"]
mass = np.array([3.0, 1.0, 1.0, 0.25, 0.25])
# x to the right, y up. Each row is one mass.
position = np.array([[0.0, 40.0], [-7.5, 16.0], [7.5, 16.0], [-10.0, 2.0], [10.0, 2.0]])


def centre(mass, position):
    return (mass[:, None] * position).sum(axis=0) / mass.sum()


for name, m, (x, y) in zip(names, mass, position):
    print(f"{name:10} {m:4.2f} kg at ({x:5.1f}, {y:4.1f})")
x, y = centre(mass, position)
print(f"total {mass.sum():.2f} kg, centre of mass at ({x:.1f}, {y:.1f}) cm")

# Hold a 1 kg box 20 cm out to the right, at torso height.
x, y = centre(np.append(mass, 1.0), np.vstack([position, [20.0, 40.0]]))
print(f"with the box: centre of mass at ({x:.2f}, {y:.2f}) cm")
