# Sizes and resistances of copper wire, from the AWG size number.
import math

COPPER = 1.68e-8  # resistivity of copper at 20 C, in ohm metres


def diameter_mm(awg):
    return 0.127 * 92 ** ((36 - awg) / 39)


def area_mm2(awg):
    return math.pi / 4 * diameter_mm(awg) ** 2


def ohm_per_metre(awg):
    return COPPER / (area_mm2(awg) * 1e-6)


print("AWG  diameter mm  area mm2  milliohm per metre")
for awg in [20, 22, 24, 26, 28, 30]:
    print(f"{awg:3}  {diameter_mm(awg):11.3f}  {area_mm2(awg):8.3f}  {ohm_per_metre(awg) * 1000:18.1f}")
