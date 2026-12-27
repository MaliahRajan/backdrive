R = 3.0            # ohm when cold
RTH = 20.0         # K of temperature rise for each watt, once settled
CTH = 3.0          # joules needed to warm the windings by 1 K
COPPER = 0.0039    # resistance of copper rises by this fraction per K
DT = 0.1           # seconds per step


def step(rise, amps):
    """The temperature rise one time step later, with a fixed current flowing."""
    heat_in = amps**2 * R * (1 + COPPER * rise)
    return rise + (heat_in - rise / RTH) / CTH * DT


def warm(amps, seconds):
    """Temperature rise (K) of the windings after `seconds` at a fixed current."""
    rise = 0.0
    for _ in range(round(seconds / DT)):
        rise = step(rise, amps)
    return rise


def time_to(amps, limit=80.0, longest=3600):
    """Seconds until the rise passes `limit`, or None if it never does."""
    rise = 0.0
    for second in range(1, longest + 1):
        for _ in range(round(1 / DT)):
            rise = step(rise, amps)
        if rise > limit:
            return second
    return None


if __name__ == "__main__":
    for amps in [0.5, 1.0, 1.4, 2.0]:
        t = time_to(amps)
        verdict = "stays under the 80 K limit" if t is None else f"passes 80 K after {t} s"
        print(f"{amps:3.1f} A: {amps**2 * R:5.2f} W when cold, rise "
              f"{warm(amps, 10):3.0f} K after 10 s, {verdict}")
