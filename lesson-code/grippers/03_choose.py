"""Try every tool on every object, with the invented figures used in the lab."""
from math import pi

#        name: mass kg, width mm, seals suction (0 to 1), damage above N per jaw
objects = {"box": (0.2, 40, 1.0, 20), "egg": (0.06, 45, 0.5, 5),
           "plate": (0.6, 150, 1.0, 40), "bag": (0.3, 70, 0.05, 30)}


def lift(item, tool, squeeze=4.0, kpa=50, a=2):
    mass, width, seal, limit = objects[item]
    need = mass * (9.81 + a)                        # newtons, upwards
    if tool == "suction":
        force = kpa * 1000 * pi * 0.01 ** 2 * seal  # 20 mm cup
        return "held" if force >= need else "no seal" if seal < 0.3 else "came off"
    mu, gentle = (0.5, 1) if tool == "jaws" else (0.8, 3)  # soft pads spread the load
    if width > 80:
        return "too wide"
    if squeeze > limit * gentle:
        return "damaged"
    return "held" if 2 * mu * squeeze >= need else "slipped"


print("object  jaws      soft      suction")
for item in objects:
    print(f"{item:6s}  " + "  ".join(f"{lift(item, t):8s}" for t in ["jaws", "soft", "suction"]))
print("egg in hard jaws at 8 N:", lift("egg", "jaws", squeeze=8))
