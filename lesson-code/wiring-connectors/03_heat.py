# Heat made in a wire and in a contact.
import math

ALPHA = 0.0039  # how fast copper's resistance rises, per degree C


def ohm_per_metre(awg, temperature=20):
    d = 0.127 * 92 ** ((36 - awg) / 39) / 1000
    cold = 1.68e-8 / (math.pi / 4 * d ** 2)
    return cold * (1 + ALPHA * (temperature - 20))


print("Heat in each metre of 26 AWG wire at 20 C")
for amps in [0.5, 1.0, 2.0, 4.0]:
    print(f"  {amps} A  {amps ** 2 * ohm_per_metre(26):6.2f} W")

print("Resistance of one metre of 26 AWG")
for t in [20, 40, 70]:
    print(f"  at {t} C  {ohm_per_metre(26, t) * 1000:5.1f} milliohm")

print("Heat inside one contact carrying 3 A")
for ohms in [0.01, 0.2]:
    print(f"  {ohms:4} ohm  {3 ** 2 * ohms:5.2f} W")
