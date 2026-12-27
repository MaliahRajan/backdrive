import math
from importlib import import_module

need = import_module("01_needs").needs()
PEAK = 1.5 * need["peak"]      # margins chosen for this lesson, not a standard
CONT = 1.3 * need["hold"]
SPEED = need["speed"]
RPM = 2 * math.pi / 60

# name: (continuous N·m, peak N·m, no-load rad/s, mass g)
# Servos publish only a stall torque: 25% of it is our rule of thumb for continuous.
PARTS = {
    "XL330-M288, 5 V":    (0.25 * 0.52, 0.52, 103 * RPM, "18"),
    "XL430-W250, 11.1 V": (0.25 * 1.4, 1.4, 57 * RPM, "57"),
    "AK80-9 V3.0, 48 V":  (9.0, 22.0, 570 * RPM, "490"),
    # motor 134 mN·m continuous, 1690 stall, 5600 rev/min; assumed 20:1 gearbox, 80% efficient
    "EC 45 flat + 20:1":  (0.134 * 20 * 0.8, 1.69 * 20 * 0.8, 5600 * RPM / 20, "150+box"),
}


def check(cont, peak, free):
    at_speed = peak * (1 - SPEED / free)       # straight torque-speed line
    return {"continuous": cont >= CONT, "peak": peak >= PEAK,
            "speed": at_speed >= need["peak"]}


if __name__ == "__main__":
    print(f"need: continuous {CONT:.2f} N·m, peak {PEAK:.2f} N·m, {need['peak']:.2f} N·m at {SPEED:.2f} rad/s")
    for name, (cont, peak, free, mass) in PARTS.items():
        result = check(cont, peak, free)
        failed = [k for k, ok in result.items() if not ok]
        print(f"{name:19s} cont {cont:5.2f}  peak {peak:5.2f}  {mass:>7s} g  "
              + ("passes" if not failed else "fails: " + ", ".join(failed)))
