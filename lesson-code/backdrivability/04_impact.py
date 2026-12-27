# The arm hits a springy stop at 3 rad/s with the motor switched off.
# Motor friction and gearbox drag are ignored: during a fast hit it matters far less than inertia.
from importlib import import_module

m = import_module("01_resist")
ARM = 0.02          # kg·m²
STOP = 100.0        # N·m per radian, the stiffness of what it hits
DT = 1e-5


def rotor(a):
    """Rotor inertia as felt from the output."""
    return a["N"] ** 2 * a["J"] / m.backward(a["eta"])


def hit(a, speed=3.0, seconds=0.1):
    """Return (time, stop torque, torque through the gears) samples."""
    total = ARM + rotor(a)
    depth, trace = 0.0, []
    for i in range(int(seconds / DT)):
        torque = STOP * depth if depth > 0 else 0.0
        speed -= torque / total * DT
        depth += speed * DT
        trace.append(((i + 1) * DT, torque, torque * rotor(a) / total))
    return trace


if __name__ == "__main__":
    for a in (m.WIDE, m.SMALL):
        trace = hit(a)
        print(f"{a['name']}: rotor {rotor(a):.4f} kg·m², "
              f"peak on the stop {max(t[1] for t in trace):.1f} N·m, "
              f"through the gears {max(t[2] for t in trace):.1f} N·m")
