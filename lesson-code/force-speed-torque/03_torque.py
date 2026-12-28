# Can the shoulder motor hold the cup?
import math

G = 9.81
LIMIT = 1.0    # the most torque this example motor can give, in N·m


def arm_torque(mass, length, angle=0.0):
    """Torque needed to hold `mass` kg at `length` m, the arm raised `angle` degrees above level."""
    return mass * G * length * math.cos(math.radians(angle))


if __name__ == "__main__":
    print("arm level, 0.5 kg cup")
    for length in [0.1, 0.2, 0.3]:
        t = arm_torque(0.5, length)
        print(f"  {length:.1f} m arm needs {t:.2f} N·m  {'holds' if t <= LIMIT else 'drops'}")
    print("0.3 m arm, raised")
    for angle in [0, 45, 60, 90]:
        t = arm_torque(0.5, 0.3, angle)
        print(f"  {angle:2d} degrees needs {t:.2f} N·m  {'holds' if t <= LIMIT else 'drops'}")
