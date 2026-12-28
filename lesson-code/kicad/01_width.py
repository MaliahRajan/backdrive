# IPC-2221 width for an outer copper track, and what that track costs in voltage.
RHO = 1.7e-8          # resistivity of copper, ohm metres
THICK = 35e-6         # "1 oz" copper, metres


def min_width_mm(amps, rise_c=10):
    area_mil2 = (amps / (0.048 * rise_c ** 0.44)) ** (1 / 0.725)
    return area_mil2 / 1.378 * 0.0254     # 1.378 mil is the copper thickness


def drop(amps, width_mm, length_mm):
    ohms = RHO * (length_mm / 1000) / (width_mm / 1000 * THICK)
    return amps * ohms, amps ** 2 * ohms


print("amps   min width mm   drop over 50 mm   heat")
for amps in (0.5, 1.0, 1.5, 3.0):
    w = min_width_mm(amps)
    volts, watts = drop(amps, w, 50)
    print(f"{amps:4.1f} {w:14.2f} {volts * 1000:14.0f} mV {watts:6.2f} W")
volts, watts = drop(1.5, 0.25, 50)
print(f"1.5 A in a 0.25 mm track: {volts * 1000:.0f} mV and {watts:.2f} W")
