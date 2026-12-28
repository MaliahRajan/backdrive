# The same noise on one wire and on a pair.
import math

SENT = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1]
MISMATCH = {"flat": 0.6, "twisted": 0.05}   # made-up share of noise that differs


def noise(k):
    return math.sin(12.9898 * (k + 1))      # repeatable stand-in, -1 to 1


def errors(wiring, amp):
    wrong = 0
    for k, bit in enumerate(SENT):
        n = amp * noise(k)
        if wiring == "single":
            seen = (3.3 if bit else 0) + n - 1.65
        else:
            seen = (2 if bit else -2) + n * MISMATCH[wiring]
        wrong += (1 if seen > 0 else 0) != bit
    return wrong


print(f"bit errors out of {len(SENT)}")
print("noise V   single   flat pair   twisted pair")
for amp in (0.5, 1.5, 2.0, 3.0, 4.0, 6.0):
    print(f"{amp:7.1f} {errors('single', amp):8d} {errors('flat', amp):11d} {errors('twisted', amp):14d}")
