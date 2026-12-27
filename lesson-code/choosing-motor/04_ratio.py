from importlib import import_module

need = import_module("01_needs").needs()
INERTIA = 0.02                        # kg·m², the load
# maxon EC 45 flat 70 W, 24 V (part 651614)
KT, RESISTANCE = 0.0404, 0.573        # N·m/A, ohm
ROTOR = 181e-7                        # kg·m² (181 g·cm²)
THERMAL = 2.55 + 6.64                 # K/W, housing to air plus winding to housing
AMBIENT, ETA = 25.0, 0.8              # °C; gearbox efficiency is an assumption


def hold_level(ratio):
    """Current, heat and settled winding temperature while holding the arm level."""
    eta = 1.0 if ratio == 1 else ETA  # no gearbox, no gearbox loss
    amps = need["hold"] / (ratio * eta) / KT
    r = RESISTANCE
    for _ in range(200):              # copper's resistance rises as it warms
        temp = AMBIENT + amps**2 * r * THERMAL
        r = RESISTANCE * (1 + 0.0039 * (min(temp, 1000) - 25))
    return amps, amps**2 * r, temp


if __name__ == "__main__":
    for ratio in [1, 5, 10, 20, 50, 100]:
        amps, watts, temp = hold_level(ratio)
        rotor = ratio**2 * ROTOR
        hot = f"{temp:5.0f} °C" if temp < 125 else "over 125 °C"
        print(f"N = {ratio:3d}: {amps:5.2f} A, {watts:6.1f} W, winding {hot:>11s}, "
              f"rotor feels like {rotor:.4f} kg·m² ({rotor / INERTIA:.2f} x load)")
