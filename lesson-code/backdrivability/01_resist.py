# Two invented example actuators that can both hold the course joint.
# Kt N·m/A, R ohm, J rotor inertia kg·m², friction N·m at the motor,
# b N·m·s/rad at the motor, N gear ratio, eta gear efficiency,
# drag N·m of gear friction measured at the output.
WIDE = dict(name="wide motor, 6:1", Kt=0.12, R=0.4, J=1.2e-4,
            friction=0.02, b=2e-4, N=6, eta=0.95, drag=0.03)
SMALL = dict(name="small motor, 200:1", Kt=0.015, R=3.0, J=1.5e-6,
             friction=0.001, b=2e-6, N=200, eta=0.70, drag=0.10)


def backward(eta):
    """Efficiency when the output drives the motor. Zero or less: locked."""
    return 2 - 1 / eta


def push(a, speed, accel=0.0, shorted=False):
    """Torque needed at the output to move the joint from outside."""
    brake = a["Kt"] ** 2 / a["R"] if shorted else 0.0   # Ke equals Kt
    at_motor = (a["N"] * a["friction"]
                + a["N"] ** 2 * (a["b"] + brake) * speed
                + a["N"] ** 2 * a["J"] * accel)
    back = backward(a["eta"])
    if back <= 1e-9:
        return float("inf")                  # the gears are locked from this side
    return at_motor / back + a["drag"]


if __name__ == "__main__":
    for a in (WIDE, SMALL):
        print(a["name"])
        for label, args in [("creeping", (0.0,)),
                            ("1 rad/s, motor open", (1.0,)),
                            ("1 rad/s, motor shorted", (1.0, 0.0, True)),
                            ("1 rad/s and 10 rad/s², open", (1.0, 10.0))]:
            t = push(a, *args)
            print(f"  {label:28s} {t:5.2f} N·m = {t / 0.2:5.1f} N at 0.2 m")
