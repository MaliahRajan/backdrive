# The example motor seen through a gearbox, holding and lifting the course arm.
STALL = 0.03        # N·m, motor torque at zero speed
NO_LOAD = 600.0     # rad/s, motor speed with no load
ETA = 0.9 ** 3      # three gear stages, each assumed 90% efficient
HOLD = 0.5 * 9.81 * 0.2   # N·m to hold the arm level


def output(ratio, eta=ETA):
    """Stall torque (N·m) and no-load speed (rad/s) at the gearbox output."""
    return eta * ratio * STALL, NO_LOAD / ratio


def speed_under(load, ratio, eta=ETA):
    """Steady output speed while delivering `load`, or None if it cannot."""
    stall, free = output(ratio, eta)
    return free * (1 - load / stall) if stall > load else None


if __name__ == "__main__":
    print(f"efficiency {ETA:.3f}, load {HOLD:.3f} N·m")
    print("ratio  stall N·m  free rad/s  lifting rad/s")
    for n in [30, 50, 100, 200, 300]:
        stall, free = output(n)
        w = speed_under(HOLD, n)
        lifting = "cannot" if w is None else f"{w:.2f}"
        print(f"{n:5d}  {stall:9.2f}  {free:10.1f}  {lifting:>13}")
    print(f"smallest ratio that can hold the arm: {HOLD / (ETA * STALL):.1f}")
