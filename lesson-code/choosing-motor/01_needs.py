import math

MASS, LENGTH, G = 0.5, 0.2, 9.81      # kg, m, m/s²
INERTIA = MASS * LENGTH**2            # kg·m²
SWEEP = math.pi / 2                   # rad, from hanging down to level
MOVE_TIME = 0.8                       # s: speed up for half, slow down for half


def needs(mass=MASS, length=LENGTH, move_time=MOVE_TIME):
    """What the joint asks of its actuator, measured at the output shaft."""
    speed = 2 * SWEEP / move_time             # peak speed of a triangular profile
    accel = 4 * SWEEP / move_time**2
    hold = mass * G * length                  # gravity torque when level
    spin_up = mass * length**2 * accel        # extra torque to accelerate
    return {"speed": speed, "accel": accel, "hold": hold,
            "spin_up": spin_up, "peak": hold + spin_up}


if __name__ == "__main__":
    n = needs()
    print(f"peak speed        {n['speed']:.2f} rad/s = {n['speed'] * 60 / (2 * math.pi):.1f} rev/min")
    print(f"acceleration      {n['accel']:.2f} rad/s²")
    print(f"holding torque    {n['hold']:.3f} N·m")
    print(f"accelerating      {n['spin_up']:.3f} N·m")
    print(f"worst-case torque {n['peak']:.3f} N·m")
    print(f"power at worst    {n['peak'] * n['speed']:.1f} W (torque x speed)")
