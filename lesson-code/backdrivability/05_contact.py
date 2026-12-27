# Noticing a touch from motor current while the joint creeps at 0.5 rad/s.
from importlib import import_module

m = import_module("01_resist")
SPEED = 0.5         # rad/s, held by the speed controller
WALL = 100.0        # N·m per radian
NOISE = 0.01        # A, standard deviation of the current reading
UNSURE = 0.30       # real friction may differ from the model by this share


def friction_seen(a):
    """Friction in the current reading, expressed as output torque."""
    return a["N"] * a["friction"] * a["eta"] + a["drag"]


def threshold(a):
    """Smallest estimate we trust: friction error plus three noise widths."""
    return UNSURE * friction_seen(a) + 3 * NOISE * a["N"] * a["Kt"] * a["eta"]


def latest(a):
    """Contact torque at detection if real friction is below the model."""
    return threshold(a) + UNSURE * friction_seen(a)


if __name__ == "__main__":
    for a in (m.WIDE, m.SMALL):
        t = latest(a)
        print(f"{a['name']}: threshold {threshold(a):.3f} N·m; worst case noticed at "
              f"{t:.3f} N·m ({t / 0.2:.2f} N at 0.2 m), "
              f"{t / (WALL * SPEED) * 1000:.1f} ms after touching")
