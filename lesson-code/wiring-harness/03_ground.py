# A data signal is measured against ground. What if ground itself moves?
import math

AREA = math.pi / 4 * (0.127 * 92 ** ((36 - 26) / 39) / 1000) ** 2
PER_METRE = 1.68e-8 / AREA  # ohms, 26 AWG copper

for length in [0.1, 0.5, 2.0]:
    ohms = length * PER_METRE
    for amps in [0.1, 3.0]:
        print(f"{length:3} m of shared ground, {amps:3} A: ground moves {ohms * amps * 1000:6.1f} mV")
