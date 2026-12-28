# Voltage left at a servo after current has gone out and back along a lead.
import math

SUPPLY = 5.0     # volts
MINIMUM = 3.7    # lowest input voltage of the XL330-M288, from its manual
CONTACT = 0.01   # ohms for each of four contacts: an assumed value


def ohm_per_metre(awg):
    d = 0.127 * 92 ** ((36 - awg) / 39) / 1000  # metres
    return 1.68e-8 / (math.pi / 4 * d ** 2)


def volts_left(awg, length, amps):
    ohms = 2 * length * ohm_per_metre(awg) + 4 * CONTACT
    return SUPPLY - amps * ohms


AMPS = 1.47  # one stalled XL330 at 5 V
print(f"{AMPS} A through a lead from a {SUPPLY} V supply")
print("AWG   0.3 m   1 m     3 m")
for awg in [22, 26, 30]:
    row = [volts_left(awg, length, AMPS) for length in (0.3, 1.0, 3.0)]
    print(f"{awg}    " + "  ".join(f"{v:5.2f}{'*' if v < MINIMUM else ' '}" for v in row))
print("* below the servo's minimum")
