import math

LOAD = 0.981          # N·m, the course joint held level
VOLTS = 24.0          # an example supply
BASE_KV, BASE_R = 100, 0.5   # example motor: rpm per volt, ohms between two wires


def kt_from_kv(kv):
    """Torque constant in N·m/A for an ideal motor with Kv in rpm per volt."""
    return 60 / (2 * math.pi * kv)


def rewound_r(kv):
    """Same motor, same amount of copper, different number of turns."""
    return BASE_R * (BASE_KV / kv) ** 2


if __name__ == "__main__":
    print("  Kv   no-load rpm   Kt N·m/A    R ohm   amps to hold   heat W")
    for kv in [50, 100, 300, 900]:
        kt, r = kt_from_kv(kv), rewound_r(kv)
        amps = LOAD / kt
        print(f"{kv:4d}   {kv * VOLTS:11.0f}   {kt:8.4f}   {r:6.3f}   {amps:12.1f}   {amps ** 2 * r:6.1f}")

    ratio, eta = 10, 0.9              # an example gearbox
    amps = LOAD / (ratio * eta) / kt_from_kv(BASE_KV)
    print()
    print(f"Kv {BASE_KV} with a {ratio}:1 gear, efficiency {eta}: {amps:.2f} A, "
          f"{amps ** 2 * BASE_R:.2f} W, no-load output {BASE_KV * VOLTS / ratio:.0f} rpm")
