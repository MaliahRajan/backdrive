# The motor's own rotor, seen from the joint.
from importlib import import_module
out = import_module("02_output")

J_ARM = 0.02        # kg·m², the course arm
J_ROTOR = 1e-6      # kg·m², the example motor's rotor


def reflected(ratio):
    return ratio ** 2 * J_ROTOR


def start_accel(ratio, eta=out.ETA):
    """Angular acceleration (rad/s²) lifting from level, at the first instant."""
    stall, _ = out.output(ratio, eta)
    return (stall - out.HOLD) / (J_ARM + reflected(ratio))


if __name__ == "__main__":
    print("ratio  rotor at joint  total J  accel rad/s²")
    for n in [50, 100, 200, 300, 400]:
        print(f"{n:5d}  {reflected(n):14.4f}  {J_ARM + reflected(n):7.4f}  {start_accel(n):12.1f}")
    best = max(range(46, 1001), key=start_accel)
    print(f"quickest start off level: ratio {best}, {start_accel(best):.1f} rad/s²")
    print(f"with no gravity and no losses: ratio {(J_ARM / J_ROTOR) ** 0.5:.0f}")
