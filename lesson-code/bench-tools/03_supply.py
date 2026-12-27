# A bench supply holds its set voltage until that would need more than the current limit.


def supply(load_ohms, volts=12.0, limit=0.1):
    """Return (volts, amps, mode) at the output."""
    if volts / load_ohms <= limit:
        return volts, volts / load_ohms, "CV"
    return limit * load_ohms, limit, "CC"


if __name__ == "__main__":
    for ohms in [1000.0, 240.0, 120.0, 24.0, 0.2]:
        v, i, mode = supply(ohms)
        print(f"load {ohms:6.1f} ohm  {v:5.2f} V  {i * 1000:5.1f} mA  {mode}")
    print()
    for limit in [0.1, 3.0]:
        v, i, mode = supply(0.2, limit=limit)
        print(f"0.2 ohm short, limit {limit} A: {i * i * 0.2:.3f} W of heat in the short")
